import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

import { products } from "../product-service/products.js";

const REGION = 'us-east-1';
const TABLE_NAME_PRODUCTS = 'Products';

const dynamoDB = new DynamoDBClient({ region: REGION });

const prescript = async () => {
    products.forEach(async product => {
         const command = new PutItemCommand({
            TableName: TABLE_NAME_PRODUCTS,
            Item: {
                id: { S: product.id },
                createdAt: { N: String(Date.now()) },                  
                title: { S: product.title },
                description: { S: product.description },  
                price: { N: String(product.price) }   
            }
        });

        await dynamoDB.send(command);
    })
}

prescript();
