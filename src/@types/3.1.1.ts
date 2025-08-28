import { HttpMethod, HttpStatus, PathString } from "./common";

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#contact-object
 */
interface Contact {
  name?: string;
  url?: string;
  email?: string;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#license-object
 */
interface License {
  name: string;
  identifier?: string;
  url?: string;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#info-object
 */
interface Info {
  title: string;
  version: string;
  summary?: string;
  description?: string;
  termsOfService?: string;
  contact?: Contact;
  licence?: License;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#server-variable-object
 */
interface ServerVariable {
  default: string;
  enum?: string[];
  description?: string;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#server-object
 */
interface Server {
  url: string;
  description?: string;
  variables?: { [key: string]: ServerVariable };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#external-documentation-object
 */
interface ExternalDocumentation {
  url: string;
  description?: string;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#parameter-object
 */
interface Parameter {
  name: string;
  in: "query" | "header" | "path" | "cookie";
  description?: string;
  required: boolean;
  deprecated: boolean;
  allowEmptyValue: boolean;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#reference-object
 */
interface Reference {
  $ref: string;
  summary?: string;
  description?: string;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#discriminator-object
 */
interface Discriminator {
  propertyName: string;
  mapping?: { [key: string]: string };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#xml-object
 */
interface XML {
  name?: string;
  namespace?: string;
  prefix?: string;
  attribute?: boolean;
  wrapped?: boolean;
}

/**
 *  @link https://spec.openapis.org/oas/v3.1.1.html#schema-object
 */
interface Schema {
  discriminator?: Discriminator;
  xml?: XML;
  externalDocs?: ExternalDocumentation;
  example?: any;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#example-object
 */
interface Example {
  summary?: string;
  description?: string;
  value: any;
  externalValue: any;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#encoding-object
 */
interface Encoding {
  contentType: string;
  headers: { [key: string]: Header | Reference };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#media-type-object
 */
interface MediaType {
  schema?: Schema;
  example?: any;
  examples?: { [key: string]: Example | Reference };
  encoding?: { [key: string]: Encoding };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#request-body-object
 */
interface RequestBodyObject {
  content: { [key: string]: MediaType };
  required?: boolean;
  description?: string;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#header-object
 */
interface Header {
  description?: string;
  required?: boolean;
  deprecated?: boolean;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#fixed-fields-for-use-with-schema-0
 */
interface HeaderWithSchema extends Header {
  style?: string;
  explode?: boolean;
  schema?: Schema | Reference;
  example?: any;
  examples?: { [key: string]: Example | Reference };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#fixed-fields-for-use-with-content-0
 */
interface HeaderWithContent extends Header {
  content?: { [key: string]: MediaType };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#link-object
 */
interface Link {
  operationRef?: string;
  operationId?: string;
  parameters?: { [key: string]: string };
  requestBody?: string;
  description?: string;
  server?: Server;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#response-object
 */
interface Response {
  description: string;
  headers?: { [key: string]: Header | Reference };
  content?: { [key: string]: MediaType };
  links?: { [key: string]: Link | Reference };
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#responses-object
 */
type Responses = {
  [key in HttpStatus | "default"]?: Response | Reference;
};

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#callback-object
 */
interface Callback {
  [key: string]: PathItem;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#security-requirement-object
 */
interface SecurityRequirement {}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#operation-object
 */
interface Operation {
  tags?: string[];
  summary?: string;
  description?: string;
  externalDocs?: ExternalDocumentation;
  operationId?: string;
  parameters?: (Parameter | Reference)[];
  requestBody?: (RequestBodyObject | Reference)[];
  responses?: Responses;
  callbacks?: { [key: string]: Callback | Reference };
  deprecated?: boolean;
  security?: SecurityRequirement;
  servers?: Server[];
}

type PathMethodOperation = {
  [method in Lowercase<HttpMethod>]?: Operation;
};

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#path-item-object
 */
interface PathItem extends PathMethodOperation {
  $ref?: string;
  summary?: string;
  description?: string;
  servers?: Server[];
  parameters?: Parameter | Reference;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#paths-object
 */
interface Paths {
  [key: PathString]: PathItem;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#tag-object
 */
interface Tag {
  name: string;
  description?: string;
  externalDocs?: ExternalDocumentation;
}

/**
 * @link https://spec.openapis.org/oas/v3.1.1.html#openapi-object
 */
export interface OpenApi {
  openapi: "3.1.1";
  info: Info;
  jsonSchemaDialect?: "$schema" | "$id" | "$ref" | "$dynamicRef";
  servers?: Server[];
  paths?: Paths;
  webhooks?: [];
  components?: [];
  security?: SecurityRequirement[];
  tags?: Tag[];
  externalDocs?: ExternalDocumentation;
}
