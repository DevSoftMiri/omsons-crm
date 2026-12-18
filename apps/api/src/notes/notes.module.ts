import { Module } from "@nestjs/common";
import { NotesController } from "./notes.controller";
import { NotesService } from "./notes.service";
import { CompanyActivityModule } from "../company-activity/company-activity.module";

@Module({ imports: [CompanyActivityModule], controllers: [NotesController], providers: [NotesService] })
export class NotesModule {}
