import {
  Controller, Get, Post, Body, Param, Query,
  UseGuards, Req, ParseIntPipe, Optional,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RecipesService } from './recipes.service';
import { IsInt, Min, Max, IsString, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class RateDto {
  @IsInt() @Min(1) @Max(5)
  score: number;

  @IsOptional() @IsString()
  comment?: string;
}

@Controller('recipes')
export class RecipesController {
  constructor(private recipesService: RecipesService) {}

  @Get()
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('mealType') mealType?: string,
    @Query('difficulty') difficulty?: string,
    @Query('search') search?: string,
  ) {
    return this.recipesService.findAll({ page: +page, limit: +limit, mealType, difficulty, search });
  }

  @Get(':slug')
  findOne(
    @Param('slug') slug: string,
    @Query('servings') servings?: string,
  ) {
    return this.recipesService.findOne(slug, servings ? +servings : undefined);
  }

  @Post(':id/rate')
  @UseGuards(JwtAuthGuard)
  rateRecipe(
    @Param('id') id: string,
    @Body() dto: RateDto,
    @CurrentUser() user: any,
  ) {
    return this.recipesService.rateRecipe(user.id, id, dto.score, dto.comment);
  }
}
