import { CfnOutput, RemovalPolicy, Stack, StackProps, Stage } from 'aws-cdk-lib';
import { BlockPublicAccess, Bucket } from 'aws-cdk-lib/aws-s3';
import {CodePipeline, CodePipelineSource, ManualApprovalStep, ShellStep} from 'aws-cdk-lib/pipelines';
import { Construct } from 'constructs';

class BucketStack extends Stack {
    constructor(scope: Construct, id: string, props: StackProps) {
        super(scope, id, props);

        const bucket = new Bucket(this, 'HelloBucket', {
            blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
            removalPolicy: RemovalPolicy.DESTROY,
            bucketName: "sam-bucket-for-test-117"
        });

        new CfnOutput(this, 'BucketName', { value: bucket.bucketName });
        new CfnOutput(this, 'BucketArn', { value: bucket.bucketArn });
    }
}


export class BucketPipelineStack extends Stack {
    constructor(scope: Construct, id: string, props: StackProps) {
        super(scope, id, props);

        const pipeline = new CodePipeline(this, 'Pipeline', {
            pipelineName: 'BucketPipeline',
            synth: new ShellStep('Synth', {
                input: CodePipelineSource.connection('SaifuddinMerchant/cdk-code-pipeline', 'main', {
                    connectionArn: 'arn:aws:codeconnections:us-east-1:884457518744:connection/08366253-ba83-424b-9b0c-9ecd0104e620',
                }),
                commands: ['npm ci', 'npm run build', 'npx cdk synth'],
            }),
        });

        const dev = new Stage(this, 'Dev', { env: props.env });
        new BucketStack(dev, 'BucketStack', {
            stackName: 'PipelineBucketDevStack',
        });

        pipeline.addStage(dev);
        const dev_validate = new Stage(this, 'Dev-Validate', { env: props.env });
        pipeline.addStage(dev_validate, {
            post: [
                new ManualApprovalStep('Validate', {
                    comment: 'Verify the S3 bucket in the AWS console, then approve.',
                }),
            ],
        });
    }
}