import { test, expect } from "@playwright/test";
import { faker } from "@faker-js/faker";
const PROXY_URL = process.env.BASE_URL + "/api/login";

test.describe("Proxy Service - Valid Test Cases", () => {
  {
    tag: ["@valid"];
  }
  test.describe("Positive requests", () => {
    test("Valid request with standard string user type", async ({
      request,
    }) => {
      const dynamicUser = faker.internet.username();
      const dynamicPassword = faker.internet.password();

      const response = await request.post(PROXY_URL, {
        data: { user: dynamicUser, password: dynamicPassword },
      });

      const textResponse = await response.text();
      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);

      const body = JSON.parse(textResponse);
      expect(body).not.toHaveProperty("user");
      expect(body).toHaveProperty("token");
      expect(body).toHaveProperty("expires_in");
    });

    test("Valid request with numeric user type", async ({ request }) => {
      const dynamicUser = faker.number.int({ min: 1, max: 999999 });
      const dynamicPassword = faker.internet.password();

      const response = await request.post(PROXY_URL, {
        data: { user: dynamicUser, password: dynamicPassword },
      });

      const textResponse = await response.text();
      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);

      const body = JSON.parse(textResponse);
      expect(body).not.toHaveProperty("user");
      expect(body).toHaveProperty("token");
      expect(body).toHaveProperty("expires_in");
    });
  });

  test.describe("Edge cases", () => {
    test("Handles large payloads", async ({ request }) => {
      const baseString = faker.string.alphanumeric(1024);
      const largeString = baseString.repeat(512);

      const response = await request.post(PROXY_URL, {
        data: {
          user: faker.internet.username(),
          password: largeString,
        },
      });

      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);
    });

    test("Handles special characters in user field", async ({ request }) => {
      const specialCharsUser = faker.string.symbol({ min: 10, max: 30 });
      const dynamicPassword = faker.internet.password();

      const response = await request.post(PROXY_URL, {
        data: { user: specialCharsUser, password: dynamicPassword },
      });

      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);
    });

    test("Handles unicode characters in user field", async ({ request }) => {
      const dynamicPassword = faker.internet.password();
      const response = await request.post(PROXY_URL, {
        data: { user: "--", password: dynamicPassword },
      });

      expect(response.ok()).toBeTruthy();
      expect(response.status()).toBe(200);
    });
  });
});
