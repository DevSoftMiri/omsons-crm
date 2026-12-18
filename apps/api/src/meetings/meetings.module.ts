import { Module } from "@nestjs/common";
import { MeetingsController } from "./meetings.controller";
import { MeetingsService } from "./meetings.service";
import { CompanyActivityModule } from "../company-activity/company-activity.module";

@Module({ imports: [CompanyActivityModule], controllers: [MeetingsController], providers: [MeetingsService] })
export class MeetingsModule {}
