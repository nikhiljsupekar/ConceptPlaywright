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
