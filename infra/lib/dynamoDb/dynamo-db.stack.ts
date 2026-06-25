import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as cdk from 'aws-cdk-lib';
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";

import { join } from 'path';
import { Construct } from "constructs";

const TableName = 'Products';

export class DynamoStack extends cdk.Stack {
    public readonly productsTable: dynamodb.Table;
  
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {

    super(scope, id, props);

    this.productsTable = new dynamodb.Table(this, "Products", {
      tableName: 'Products',
      partitionKey: {
        name: "id",
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: "createdAt",
        type: dynamodb.AttributeType.NUMBER,
      },
    });

    const addProductLambda = new lambda.Function(this, 'add-product', {
      runtime: lambda.Runtime.NODEJS_20_X,
      memorySize: 1024,
      timeout: cdk.Duration.seconds(5),
      handler: 'handler.addProduct',
      code: lambda.Code.fromAsset(join(__dirname, './')),
      environment: {
        TABLE_NAME: TableName
      }
    });

    this.productsTable.grantWriteData(addProductLambda);
  };
}
