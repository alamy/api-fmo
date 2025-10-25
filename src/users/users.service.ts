import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { promises as fs } from 'fs';
import * as path from 'path';

export interface User {
  id: number;
  name: string;
  phone: string;
  password: string;
  cargo: string;
}

const USERS_FILE = path.resolve(__dirname, 'users.json');

@Injectable()
export class UsersService {
  private async readUsers(): Promise<User[]> {
    try {
      const data = await fs.readFile(USERS_FILE, 'utf-8');
      return JSON.parse(data) as User[];
    } catch (err) {
      // Se o arquivo não existe, retorna array vazio
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        return [];
      }
      throw new InternalServerErrorException(
        'Erro ao ler o arquivo de usuários',
      );
    }
  }

  private async writeUsers(users: User[]): Promise<void> {
    try {
      await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
    } catch {
      throw new InternalServerErrorException(
        'Erro ao salvar o arquivo de usuários',
      );
    }
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const users = await this.readUsers();
    const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
    const user: User = {
      id: nextId,
      ...createUserDto,
    };
    users.push(user);
    await this.writeUsers(users);
    return user;
  }

  async findAll(): Promise<User[]> {
    return await this.readUsers();
  }

  async findOne(id: number): Promise<User> {
    const users = await this.readUsers();
    const user = users.find((u) => u.id === id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const users = await this.readUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) throw new NotFoundException('Usuário não encontrado');
    users[index] = { ...users[index], ...updateUserDto };
    await this.writeUsers(users);
    return users[index];
  }

  async remove(id: number): Promise<void> {
    const users = await this.readUsers();
    const index = users.findIndex((u) => u.id === id);
    if (index === -1) throw new NotFoundException('Usuário não encontrado');
    users.splice(index, 1);
    await this.writeUsers(users);
  }
}
