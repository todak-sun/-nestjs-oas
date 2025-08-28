import { OpenApi3_1_1 } from "../@types";

export const createSchema = (): OpenApi3_1_1 => {
  return {
    info: { title: "", version: "" },
    openapi: "3.1.1",
  };
};
