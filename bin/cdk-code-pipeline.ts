#!/usr/bin/env node
import { App } from 'aws-cdk-lib';
import { BucketPipelineStack } from '../lib/bucket-pipeline-stack';

const app = new App();

new BucketPipelineStack(app, 'BucketPipelineStack', {
    env: {
        account: process.env.CDK_DEFAULT_ACCOUNT,
        region: process.env.CDK_DEFAULT_REGION,
    },
});