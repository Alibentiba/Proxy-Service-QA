import { test, expect } from "@playwright/test";
import { faker } from "@faker-js/faker";

const PROXY_URL = process.env.BASE_URL + "/api/login";

test.describe("Proxy Service - Invalid Test Cases", () => {
  {
    tag: ["@invalid"];
  }
  test.describe("Negative data payload tests", () => {
    test('Returns 400 when "user" field is missing in request', async ({
      request,
    }) => {
      const dynamicPassword = faker.internet.password();
      const response = await request.post(PROXY_URL, {
        data: { password: dynamicPassword },
      });

      expect(response.status()).toBe(400);
      const errorBody = await response.json();
      expect(errorBody.detail).toBe("Missing 'user' key in request body");
    });

    test("Returns 400 when body is empty", async ({ request }) => {
      const response = await request.post(PROXY_URL, {
        data: {},
      });

      expect(response.status()).toBe(400);
    });

    test("Handles invalid JSON gracefully", async ({ request }) => {
      const response = await request.post(PROXY_URL, {
        data: '{"user": "unfinished_json',
        headers: {
          "Content-Type": "application/json",
        },
      });

      expect(response.status()).toBe(400);
    });

    test('Returns 400 if downstream response missing "user"', async ({
      request,
    }) => {
      const dynamicPassword = faker.internet.password();
      const response = await request.post(PROXY_URL, {
        headers: {
          "x-mock-action": "omit_user_in_downstream",
        },
        data: { user: "trigger_bad_response", password: dynamicPassword },
      });
      expect(response.status()).toBe(400);
      const errorBody = await response.json();
      expect(errorBody.detail).toBe("Missing 'user' key in response body");
    });
  });

  test.describe("Invalid HTTP methods", () => {
    const dynamicUser = faker.internet.username();
    const dynamicPassword = faker.internet.password();
    const dynamicPayload = { user: dynamicUser, password: dynamicPassword };

    test("GET method should fail", async ({ request }) => {
      const response = await request.get(PROXY_URL, { data: dynamicPayload });
      expect([404, 405]).toContain(response.status());
    });

    test("PUT method should fail", async ({ request }) => {
      const response = await request.post(PROXY_URL, { data: dynamicPayload });
      expect([404, 405]).toContain(response.status());
    });

    test("DELETE method should fail", async ({ request }) => {
      const response = await request.delete(PROXY_URL, {
        data: dynamicPayload,
      });
      expect([404, 405]).toContain(response.status());
    });
  });
});
