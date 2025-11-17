import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateCommentDto } from './dto/create-comments.dto';
import { CommentMasterService } from './comment-master.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ListCommentsDto } from './dto/list-comments.dto';

@ApiBearerAuth('authorization')
@Controller('comment-master')
export class CommentMasterController {
  constructor(private readonly commentMasterService: CommentMasterService) {}

  @Post()
  async addComment(@Body() createCommentDto: CreateCommentDto, @Req() req: Request) {
    try {
      await this.commentMasterService.addComment(createCommentDto, req);
      return { message: responseMessage.addMessage('Comment') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  async findAllComments(@Query() listCommentsDto: ListCommentsDto) {
    try {
      const data = await this.commentMasterService.findAllComments(listCommentsDto);
      return { data: data.data, totalCount: data.totalCount };
    } catch (error) {
      throw error;
    }
  }
}
