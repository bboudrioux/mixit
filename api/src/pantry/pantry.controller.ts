import {
  Controller, Get, Post, Delete, Body, Param, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PantryService } from './pantry.service';
import { IsString, IsOptional, IsNumber, IsDateString } from 'class-validator';

class UpsertPantryItemDto {
  @IsString()
  ingredientId: string;

  @IsOptional()
  @IsNumber()
  quantity?: number;

  @IsOptional()
  @IsString()
  unit?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

class DecrementDto {
  @IsString()
  recipeId: string;

  @IsNumber()
  servingsCooked: number;
}

@Controller('pantry')
@UseGuards(JwtAuthGuard)
export class PantryController {
  constructor(private pantryService: PantryService) {}

  @Get()
  getItems(@CurrentUser() user: any) {
    return this.pantryService.getItems(user.id);
  }

  @Post('items')
  upsertItem(@CurrentUser() user: any, @Body() dto: UpsertPantryItemDto) {
    return this.pantryService.upsertItem(user.id, {
      ...dto,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
    });
  }

  @Delete('items/:ingredientId')
  removeItem(@CurrentUser() user: any, @Param('ingredientId') ingredientId: string) {
    return this.pantryService.removeItem(user.id, ingredientId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  clearPantry(@CurrentUser() user: any) {
    return this.pantryService.clearPantry(user.id);
  }

  @Post('decrement')
  decrementAfterCooking(@CurrentUser() user: any, @Body() dto: DecrementDto) {
    return this.pantryService.decrementAfterCooking(user.id, dto.recipeId, dto.servingsCooked);
  }
}
