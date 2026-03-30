import { Injectable } from '@nestjs/common';
import { RolesRepository } from './roles.repository';

@Injectable()
export class RolesService {
  constructor(private rolesRepository: RolesRepository) {}

  findAll() {
    return this.rolesRepository.findAll();
  }

  findById(id: number) {
    return this.rolesRepository.findById(id);
  }

  findByName(name: string) {
    return this.rolesRepository.findByName(name);
  }
}
