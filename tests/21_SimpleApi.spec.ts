/**
 * ============================================================================
 *  API TESTING - THE SIMPLE VERSION   (GET, POST, PATCH, DELETE)
 * ============================================================================
 *
 *  WHAT IS AN API?
 *    A website has a front end (what you see) and a back end (where data lives).
 *    The API is the waiter between them: you send a REQUEST, you get a RESPONSE.
 *    In an API test there is NO browser. We talk to the server directly,
 *    so these tests run in about a second.
 *
 *  EVERY API TEST HAS THE SAME 3 STEPS:
 *      1. SEND    a request   (method + URL + optional body)
 *      2. RECEIVE a response  (status code + body)
 *      3. ASSERT  that the response is what we expect
 *
 *  THE 4 METHODS IN THIS FILE:
 *      +--------+--------------------------+-------------------+-------------+
 *      | Method | What it does             | Send a body?      | Success code|
 *      +--------+--------------------------+-------------------+-------------+
 *      | GET    | READ data                | No                | 200         |
 *      | POST   | CREATE new data          | Yes (the new data)| 201 Created |
 *      | PATCH  | CHANGE some fields       | Yes (only changes)| 200         |
 *      | DELETE | REMOVE data              | No                | 200 or 204  |
 *      +--------+--------------------------+-------------------+-------------+
 *
 *  STATUS CODES TO REMEMBER:
 *      2xx = success    4xx = YOU made a mistake (404 Not Found)   5xx = SERVER broke
 *
 *  WEBSITE USED: https://jsonplaceholder.typicode.com
 *      A free practice API. No login needed.
 *      It is a FAKE API: POST/PATCH/DELETE return a realistic answer, but
 *      nothing is really saved on the server. That is fine for learning.
 *
 *  RUN IT:   npx playwright test utils/simpleApi.spec.ts
 * ============================================================================
 */

import { test, expect } from "@playwright/test";


const BASE_URL = 'https://jsonplaceholder.typicode.com';

test.describe('simple API testing', () => {

    //GET-READ
    test('GET- read post number post 1', async ({ request }) => {

        //Send
        const response = await request.get(`${BASE_URL}/posts/1`);

        //receive
        const post = await response.json();
        console.log('GET status:', response.status());
        console.log('GET response body:', post);

        // Assert
        expect(response.status()).toBe(200); //200 ok

        expect(post.id).toBe(1);

        expect(post.title).toBeTruthy();
    });

//POST- Create a new post

test('POST- create a new post ',async ({ request }) => {

    const newPost= {
        title:'My first API test',
        body:'Hello from playwright',
        userid: 1,
    };

//send
  const response = await request.post(`${BASE_URL}/posts`,{data :newPost});

  const created = await response.json();
  console.log('POST status:', response.status());
  console.log('POST response body:', created);

  //Assert
  expect (response.status()).toBe(201);
  expect (created.title).toBe(newPost.title);
  expect(created.id).toBeDefined();
});

//Patch 

test('Patch- change only the title in post1' , async ({ request }) => {

    const response = await request.patch(`${BASE_URL}/posts/1`, {
      data:{ title :'Title changed by Patch'},  
    });
  const updated = await response.json();
  console.log('PATCH status:', response.status());
  console.log('PATCH response body:', updated);

  expect (response.status()).toBe(200);
  expect(updated.title).toBe('Title changed by Patch');
  expect(updated.body).toBeTruthy();
});


// Delete

test('detete- remove post 1', async ({ request }) => {

 const response= await request.delete(`${BASE_URL}/posts/1`);
 console.log('DELETE status:', response.status());

 expect (response.status()).toBe(200); // some API returns 204 (No content) instead

 expect(response.ok()).toBeTruthy(); // ok() is true for any 2xx status

  });

});
