/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { RequestMethod } from "@nestjs/common";
import { METHOD_METADATA, PATH_METADATA } from "@nestjs/common/constants";
import { DiscoveryService, Reflector } from "@nestjs/core";
import { Test, TestingModule } from "@nestjs/testing";
import path from "node:path";
import fs from "node:fs/promises";
import { OpenApi3_1_1 } from "src/@types";
import { Defined, PathString, ValueOf } from "src/@types/common";
import * as packageJson from "../package.json";
import { AppModule } from "./apps/app.module";
describe(`Document Tests`, () => {
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [AppModule],
      providers: [DiscoveryService, Reflector],
    }).compile();
    await module.init();
  });

  it(`discovery`, async () => {
    const discovery = module.get(DiscoveryService);

    const ALLOWED_METHODS = {
      [RequestMethod.DELETE]: "delete",
      [RequestMethod.GET]: "get",
      [RequestMethod.HEAD]: "head",
      [RequestMethod.POST]: "post",
      [RequestMethod.PUT]: "put",
      [RequestMethod.PATCH]: "patch",
      [RequestMethod.OPTIONS]: "options",
    } as const;

    const routes = discovery
      .getControllers()
      .values()
      .filter(({ metatype }) => !!metatype)
      .filter(({ metatype }) => Reflect.getMetadata(PATH_METADATA, metatype!))
      .flatMap(({ instance, metatype, name }) => {
        const basePath = Reflect.getMetadata(PATH_METADATA, metatype!) as string;
        const prototype = Object.getPrototypeOf(instance);
        return Object.getOwnPropertyNames(prototype)
          .values()
          .map((methodName) => ({ methodName, prototype, basePath, controllerName: name }));
      })
      .filter(({ methodName, prototype }) => methodName !== "constructor" && typeof prototype[methodName] === "function")
      .filter(({ methodName, prototype }) => Reflect.getMetadata(METHOD_METADATA, prototype[methodName]) in ALLOWED_METHODS)
      .map(({ basePath, methodName, prototype, controllerName }) => {
        const routePath = Reflect.getMetadata(PATH_METADATA, prototype[methodName]) as string;
        const requestMethod = Reflect.getMetadata(METHOD_METADATA, prototype[methodName]) as RequestMethod;
        const joined = path.join(basePath, routePath);
        return {
          fullPath: (joined.endsWith(`/`) ? joined.slice(0, -1) : joined) as PathString,
          httpMethod: ALLOWED_METHODS[requestMethod] as ValueOf<typeof ALLOWED_METHODS>,
          methodName: `${controllerName}.${methodName}`,
        };
      })
      .toArray();

    const groupByFullPath = routes.reduce(
      (acc, curr) => {
        (acc[curr.fullPath] || (acc[curr.fullPath] = [])).push(curr);
        return acc;
      },
      {} as { [path in PathString]: typeof routes },
    );

    const paths = Object.entries(groupByFullPath).reduce(
      (paths, [fullPath, routes]) => {
        const pathItem = routes.reduce(
          (path, item) => {
            const success = item.httpMethod === "post" ? "201" : "200";
            path[item.httpMethod] = {
              operationId: item.methodName,
              responses: {
                [success]: {
                  description: item.methodName,
                  content: {
                    "application/json": {},
                  },
                },
              },
            };
            return path;
          },
          {} as Defined<OpenApi3_1_1["paths"]>[PathString],
        );
        paths[fullPath as PathString] = pathItem;
        return paths;
      },
      {} as Defined<OpenApi3_1_1["paths"]>,
    );

    const item: OpenApi3_1_1 = {
      openapi: "3.1.1",
      info: {
        title: "app",
        version: packageJson.version,
      },
      servers: [
        {
          url: `https://api.todak.com`,
        },
      ],
      paths,
    };

    await fs.writeFile(path.join(process.cwd(), "test", `openapi.json`), JSON.stringify(item, null, 2), "utf-8");
  });

  afterAll(async () => {
    await module.close();
  });
});
