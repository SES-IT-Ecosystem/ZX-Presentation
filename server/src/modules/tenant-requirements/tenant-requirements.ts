import { UseGuards, Controller, Post, Get, Req, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/enums/role.enum';


@Controller('tenant-requirements')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.TENANT)

export class TenantRequirementsController {
    @Post()
    create(@Req() req, @Body() dto){}

    @Get('me')
    getMine(@Req() req){}
}