import json
import os
import boto3
from botocore.exceptions import ClientError

REGION = os.environ.get("AWS_REGION", "us-east-1")
BUCKET_NAME = os.environ.get("S3_BUCKET_NAME", "furnishfusion-media-assets")

s3 = boto3.client("s3", region_name=REGION)


def setup_s3_bucket():
    try:
        s3.head_bucket(Bucket=BUCKET_NAME)
        print(f"Bucket {BUCKET_NAME} already exists.")
    except ClientError:
        params = {"Bucket": BUCKET_NAME}
        if REGION != "us-east-1":
            params["CreateBucketConfiguration"] = {"LocationConstraint": REGION}
        s3.create_bucket(**params)
        print(f"Created bucket {BUCKET_NAME}.")

    # Block public ACLs; allow public read ONLY under /public/* prefix via bucket policy
    s3.put_public_access_block(
        Bucket=BUCKET_NAME,
        PublicAccessBlockConfiguration={
            "BlockPublicAcls": True,
            "IgnorePublicAcls": True,
            "BlockPublicPolicy": False,
            "RestrictPublicBuckets": False,
        },
    )

    policy = {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "AllowPublicReadCatalogImagesOnly",
                "Effect": "Allow",
                "Principal": "*",
                "Action": "s3:GetObject",
                "Resource": f"arn:aws:s3:::{BUCKET_NAME}/public/*",
            }
        ],
    }
    s3.put_bucket_policy(Bucket=BUCKET_NAME, Policy=json.dumps(policy))
    print("Applied least-privilege S3 bucket policy for /public/* assets.")


if __name__ == "__main__":
    setup_s3_bucket()
