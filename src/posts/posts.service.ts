import { Injectable, NotFoundException, InternalServerErrorException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { promises as fs } from 'fs';
import * as path from 'path';

export interface Post {
	id: number;
	usuario: string;
	comentario: string;
	data: string;
	ativo: boolean;
}

const POSTS_FILE = path.resolve(__dirname, 'posts.json');

@Injectable()
export class PostsService {
	private async readPosts(): Promise<Post[]> {
		try {
			const data = await fs.readFile(POSTS_FILE, 'utf-8');
			return JSON.parse(data) as Post[];
		} catch (err) {
			if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
				return [];
			}
			throw new InternalServerErrorException('Erro ao ler o arquivo de posts');
		}
	}

	private async writePosts(posts: Post[]): Promise<void> {
		try {
			await fs.writeFile(POSTS_FILE, JSON.stringify(posts, null, 2), 'utf-8');
		} catch {
			throw new InternalServerErrorException('Erro ao salvar o arquivo de posts');
		}
	}

	async create(createPostDto: CreatePostDto): Promise<Post> {
		const posts = await this.readPosts();
		const nextId = posts.length > 0 ? Math.max(...posts.map((p) => p.id)) + 1 : 1;
		const post: Post = {
			id: nextId,
			...createPostDto,
		};
		posts.push(post);
		await this.writePosts(posts);
		return post;
	}

	async findAll(): Promise<Post[]> {
		return await this.readPosts();
	}

	async findOne(id: number): Promise<Post> {
		const posts = await this.readPosts();
		const post = posts.find((p) => p.id === id);
		if (!post) throw new NotFoundException('Post não encontrado');
		return post;
	}

	async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
		const posts = await this.readPosts();
		const index = posts.findIndex((p) => p.id === id);
		if (index === -1) throw new NotFoundException('Post não encontrado');
		posts[index] = { ...posts[index], ...updatePostDto };
		await this.writePosts(posts);
		return posts[index];
	}

	async deactivate(id: number): Promise<Post> {
		const posts = await this.readPosts();
		const index = posts.findIndex((p) => p.id === id);
		if (index === -1) throw new NotFoundException('Post não encontrado');
		posts[index].ativo = false;
		await this.writePosts(posts);
		return posts[index];
	}
}
