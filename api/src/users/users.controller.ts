import {
  Controller, Get, Put, Post, Delete, Body, Param, UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getMe(@CurrentUser() user: any) {
    return this.usersService.findById(user.id);
  }

  @Put('me/preferences')
  updatePreferences(@CurrentUser() user: any, @Body() body: any) {
    return this.usersService.updatePreferences(user.id, body);
  }

  @Get('me/saved-recipes')
  getSavedRecipes(@CurrentUser() user: any) {
    return this.usersService.getSavedRecipes(user.id);
  }

  @Post('me/saved-recipes/:recipeId')
  saveRecipe(@CurrentUser() user: any, @Param('recipeId') recipeId: string) {
    return this.usersService.saveRecipe(user.id, recipeId);
  }

  @Delete('me/saved-recipes/:recipeId')
  unsaveRecipe(@CurrentUser() user: any, @Param('recipeId') recipeId: string) {
    return this.usersService.unsaveRecipe(user.id, recipeId);
  }

  @Get('me/cooking-history')
  getCookingHistory(@CurrentUser() user: any) {
    return this.usersService.getCookingHistory(user.id);
  }

  @Post('me/cooking-history/:recipeId')
  addHistory(@CurrentUser() user: any, @Param('recipeId') recipeId: string) {
    return this.usersService.addCookingHistory(user.id, recipeId);
  }
}
