import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

import { products } from "../product-service/products.js";

const REGION = 'us-east-1';
const TABLE_NAME_STOCK = 'stock';

const dynamoDB = new DynamoDBClient({ region: REGION });

const prescript = async () => {
    products.forEach(async product => {
         const command = new PutItemCommand({
            TableName: TABLE_NAME_STOCK,
            Item: {
                product_id : { S: product.id },
                count: { N: "100" }
            }
        });

        await dynamoDB.send(command);
    })
}

prescript();
