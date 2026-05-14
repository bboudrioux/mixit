import { Controller, Get, Query, Body, Post } from '@nestjs/common';
import { IngredientsService } from './ingredients.service';

@Controller('ingredients')
export class IngredientsController {
  constructor(private ingredientsService: IngredientsService) {}

  @Get('search')
  search(@Query('q') q: string, @Query('limit') limit = 10) {
    return this.ingredientsService.search(q, +limit);
  }

  @Get('categories')
  byCategory(@Query('category') category?: string) {
    return this.ingredientsService.findByCategory(category);
  }

  @Post('suggestions')
  suggestions(@Body('ids') ids: string[]) {
    return this.ingredientsService.getSuggestions(ids);
  }
}
