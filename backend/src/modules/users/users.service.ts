import { Injectable, NotFoundException } from '@nestjs/common';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private usersRepository: UsersRepository) {}

  findAll() {
    return this.usersRepository.findAll();
  }

  findById(id: number) {
    const user = this.usersRepository.findById(id);
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  findByEmail(email: string) {
    return this.usersRepository.findByEmail(email);
  }

  findBySupervisor(supervisorId: number) {
    return this.usersRepository.findBySupervisor(supervisorId);
  }

  async createProfile(supabaseId: string, email: string, nombreCompleto: string, idRol: number) {
    return this.usersRepository.create({
      CorreoInstitucional: email,
      NombreCompleto: nombreCompleto,
      IdRol: idRol,
      Estado: true,
    });
  }

  getProfile(userId: number) {
    return this.usersRepository.getProfile(userId);
  }

  updateProfile(userId: number, data: any) {
    return this.usersRepository.update(userId, data);
  }
}
