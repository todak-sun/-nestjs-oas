import { Controller, Delete, Get, Post, Put } from "@nestjs/common";

@Controller(`/apps`)
export class AppController {
  @Get(`/`)
  fetchApps() {
    return [];
  }

  @Post(`/`)
  createApp() {}

  @Delete(`/:id`)
  deleteApp() {}

  @Put(`/:id`)
  updateApp() {}

  @Get(`/:id`)
  getApp() {}
}
