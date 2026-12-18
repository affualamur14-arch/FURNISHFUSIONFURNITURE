# FurnishFusion – Step-by-Step AWS Cloud Deployment Guide

This guide documents how to deploy the FurnishFusion application onto Amazon Web Services (AWS) using Amazon EC2, Auto Scaling Groups, Application Load Balancer, Amazon DynamoDB, Amazon S3, AWS Lambda, Amazon SES, AWS IAM, and Amazon CloudWatch.

## 1. AWS Account & Free Tier Overview

- **Free Tier Eligible (First 12 Months / Always Free)**:
  - **EC2**: `t2.micro` or `t3.micro` (750 hours/month in the first 12 months).
  - **Application Load Balancer**: 750 ALB hours + 15 LCUs/month (first 12 months).
  - **DynamoDB**: 25 GB storage + 25 WCU / 25 RCU always-free tier (On-Demand pay-per-request also stays minimal at low traffic).
  - **S3**: 5 GB standard storage, 20,000 GET requests, 2,000 PUT requests (first 12 months).
  - **AWS Lambda**: 1,000,000 free requests and 400,000 GB-seconds/month (Always Free).
  - **Amazon SES**: Up to 3,000 free message charges/month for the first 12 months when sent from EC2.
  - **CloudWatch**: 10 custom metrics, 10 alarms, 5 GB log ingestion (Always Free).
- **Potential Charges**: Data transfer out beyond free thresholds, NAT Gateways if using private subnets, Route 53 hosted zones ($0.50/month), or scaling beyond `t3.micro` instances.

## 2. Create DynamoDB Tables

Run the schema script using an IAM user/role with DynamoDB permissions:

```bash
export AWS_REGION=us-east-1
python infrastructure/dynamodb_setup.py
```

This creates:
- `FurnishFusion_Users` (`user_id` HASH, `email-index` GSI)
- `FurnishFusion_Products` (`product_id` HASH, `category-index` GSI)
- `FurnishFusion_Cart` (`user_id` HASH, `cart_id` RANGE)
- `FurnishFusion_Orders` (`order_id` HASH, `user_id-order_date-index` GSI, DynamoDB Streams `NEW_IMAGE` enabled)

## 3. Create Amazon S3 Bucket

```bash
export S3_BUCKET_NAME=furnishfusion-media-assets-<unique-suffix>
python infrastructure/s3_setup.py
```

Upload product images under `s3://<bucket>/public/products/` so private folders remain locked down.

## 4. Configure IAM Roles (Least Privilege)

1. **EC2 Instance Role (`FurnishFusion-EC2-Role`)**:
   - Attach policies granting `dynamodb:GetItem`, `PutItem`, `UpdateItem`, `DeleteItem`, `Query`, `Scan` scoped strictly to the four `FurnishFusion_*` table ARNs.
   - Grant `s3:GetObject` and `s3:PutObject` scoped to `arn:aws:s3:::<bucket>/public/*`.
   - Grant `lambda:InvokeFunction` scoped to `FurnishFusionOrderNotification` (if invoking directly instead of DynamoDB Streams).
   - Attach `CloudWatchAgentServerPolicy` for logs and metrics.
   - **Never store IAM Access Keys on EC2 instances.**
2. **Lambda Execution Role (`FurnishFusion-Lambda-Role`)**:
   - Attach `AWSLambdaBasicExecutionRole` (CloudWatch Logs).
   - Grant `dynamodb:GetItem`, `dynamodb:UpdateItem`, `dynamodb:GetRecords`, `dynamodb:GetShardIterator`, `dynamodb:DescribeStream`, `dynamodb:ListStreams` on `FurnishFusion_Orders`.
   - Grant `ses:SendEmail` and `ses:SendRawEmail` strictly to this Lambda role.

## 5. Configure Amazon SES

1. Open **Amazon SES Console → Verified identities → Create identity**.
2. Verify your sender email address (e.g., `orders@yourdomain.com`) or domain via DNS DKIM records.
3. While in SES Sandbox, also verify test recipient addresses or request Production Access.

## 6. Deploy AWS Lambda (`lambda/order_notification.py`)

1. Package `lambda/order_notification.py` into a ZIP archive and upload to **AWS Lambda** (Python 3.12 runtime) using `FurnishFusion-Lambda-Role`.
2. Set environment variables on the Lambda function:
   - `DYNAMODB_ORDERS_TABLE=FurnishFusion_Orders`
   - `SES_SENDER_EMAIL=orders@yourdomain.com`
3. Add a **DynamoDB Trigger** pointing to `FurnishFusion_Orders` Stream (`Batch size: 1`, `Starting position: Latest`).

## 7. Security Groups

- **ALB Security Group (`ff-alb-sg`)**:
  - Inbound: TCP `80` (HTTP) and TCP `443` (HTTPS) from `0.0.0.0/0`.
- **EC2 Security Group (`ff-ec2-sg`)**:
  - Inbound: TCP `8000` (Gunicorn) ONLY from `ff-alb-sg`.
  - Inbound SSH (`22`) restricted to your admin IP or omitted entirely in favor of AWS Systems Manager Session Manager.

## 8. Launch Template, EC2, Auto Scaling Group & ALB

1. **EC2 User Data (Launch Template)** using Amazon Linux 2023 + `FurnishFusion-EC2-Role`:
```bash
#!/bin/bash
dnf update -y
dnf install -y python3-pip git amazon-cloudwatch-agent
cd /opt
git clone <YOUR_GITHUB_REPO_URL> furnishfusion
cd furnishfusion/aws-flask-deploy
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cat << 'EOF' > /etc/systemd/system/furnishfusion.service
[Unit]
Description=FurnishFusion Gunicorn Service
After=network.target

[Service]
User=ec2-user
WorkingDirectory=/opt/furnishfusion/aws-flask-deploy
Environment="USE_LOCAL_MOCK=false"
Environment="AWS_REGION=us-east-1"
Environment="FLASK_ENV=production"
ExecStart=/opt/furnishfusion/aws-flask-deploy/venv/bin/gunicorn --workers 3 --bind 0.0.0.0:8000 app:app
Restart=always

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable --now furnishfusion
```
2. **Target Group**: HTTP port `8000`, health check path `/health`, healthy threshold `2`.
3. **Application Load Balancer**: Listeners on HTTPS (`443` with ACM SSL certificate) forwarding to Target Group, and HTTP (`80`) redirecting to HTTPS.
4. **Auto Scaling Group**: Attach Launch Template & Target Group across 2+ Availability Zones (`Min: 1`, `Desired: 2`, `Max: 4`), Target Tracking Scaling Policy at `60%` Average CPU Utilization.

## 9. Monitor with Amazon CloudWatch

- Monitor **ALB** (`RequestCount`, `HTTPCode_Target_5XX_Count`, `TargetResponseTime`).
- Monitor **EC2 / ASG** (`CPUUtilization`, `GroupInServiceInstances`).
- Monitor **Lambda** (`/aws/lambda/FurnishFusionOrderNotification` logs, `Errors`, `Throttles`).
- Create a CloudWatch Alarm on `UnHealthyHostCount > 0` or `5XX > 5` to alert via SNS.
