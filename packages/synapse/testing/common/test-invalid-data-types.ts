import { test } from "@jest/globals";

import { expectBadRequest } from "./expect-bad-request";
import { TestHelper } from "../test-helper";

export interface TestInvalidDataTypesConfig {
	testFieldKey: string;
	testCases: any[];
	req: {
		clientMethod: "get" | "post" | "patch" | "delete";
		endpoint: string;
		initialData: object;
	};
	asAdmin?: boolean;
	testHelper: TestHelper;
}

export function testInvalidDataTypes(config: TestInvalidDataTypesConfig) {
	test.each(config.testCases)(`When ${config.testFieldKey} is %s, Then response should be 'HTTP 400 - bad request'`, async (testCase) => {
		const testData = {
			...config.req.initialData,
			[config.testFieldKey]: testCase,
		};

		const req = config.testHelper.client[config.req.clientMethod](config.req.endpoint);
		if (config.asAdmin) {
			const adminToken = config.testHelper.getAdminSecretToken();
			req.set("Authorization", `Bearer ${adminToken}`);
		}

		const { body, statusCode } = await req.send(testData);

		expectBadRequest(body, statusCode);
	});
}
