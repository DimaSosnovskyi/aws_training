import {products} from './products';

import { Event } from '../hello-lambda/handler';

export const main = async (event: Event) => {
    const productId = event.productId;
    const product = products.find(p => p.id === productId);

    if (!product) {
        return { message: `Product not found ${productId}` };
    }

    return product;
}