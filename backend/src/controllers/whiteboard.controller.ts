import { Request, Response } from 'express';
import { AppDataSource } from '../config/data-source';
import { Whiteboard } from '../entities/Whiteboard';
import { Like, ArrayContains } from 'typeorm';

const whiteboardRepository = AppDataSource.getRepository(Whiteboard);

export const createWhiteboard = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;
        const userId = req.user?.sub; // Keycloak user ID

        const whiteboard = new Whiteboard();
        whiteboard.name = name || 'Untitled Whiteboard';
        whiteboard.data = {}; // Initialize with empty data
        whiteboard.ownerId = userId;
        whiteboard.collaboratorIds = [];

        const savedWhiteboard = await whiteboardRepository.save(whiteboard);
        res.status(201).json(savedWhiteboard);
    } catch (error) {
        console.error('Error creating whiteboard:', error);
        res.status(500).json({ message: 'Error creating whiteboard' });
    }
};

export const getWhiteboards = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.sub;

        // Find whiteboards where user is owner OR collaborator
        // Note: TypeORM simple-array search can be tricky. 
        // For MVP, we'll fetch all and filter or use a raw query if needed.
        // But let's try to use standard find options.

        const whiteboards = await whiteboardRepository.find({
            where: [
                { ownerId: userId },
                // For simple-array, we might need a raw query or just filter in memory if volume is low.
                // Let's try a raw query for better performance or just fetch all for this user.
            ],
            order: { updatedAt: 'DESC' }
        });

        // Fetch collaborative boards separately if needed or use a custom query
        // Since simple-array is a string, we can use Like for a hacky search or just filter in memory
        // A better approach for production is a ManyToMany relation.

        // Let's fetch all and filter in memory for this MVP to be safe with simple-array
        const allWhiteboards = await whiteboardRepository.find({ order: { updatedAt: 'DESC' } });
        const userWhiteboards = allWhiteboards.filter(wb =>
            wb.ownerId === userId || (wb.collaboratorIds && wb.collaboratorIds.includes(userId))
        );

        res.json(userWhiteboards);
    } catch (error) {
        console.error('Error fetching whiteboards:', error);
        res.status(500).json({ message: 'Error fetching whiteboards' });
    }
};

export const getWhiteboard = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.sub;

        const whiteboard = await whiteboardRepository.findOneBy({ id });

        if (!whiteboard) {
            return res.status(404).json({ message: 'Whiteboard not found' });
        }

        // Access Control & Auto-Join Logic
        const isOwner = whiteboard.ownerId === userId;
        const isCollaborator = whiteboard.collaboratorIds?.includes(userId);

        if (!isOwner && !isCollaborator) {
            // Auto-join: Add user as collaborator
            if (!whiteboard.collaboratorIds) {
                whiteboard.collaboratorIds = [];
            }
            whiteboard.collaboratorIds.push(userId);
            await whiteboardRepository.save(whiteboard);
        }

        res.json(whiteboard);
    } catch (error) {
        console.error('Error fetching whiteboard:', error);
        res.status(500).json({ message: 'Error fetching whiteboard' });
    }
};

export const saveWhiteboard = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { data } = req.body;
        const userId = req.user?.sub;

        const whiteboard = await whiteboardRepository.findOneBy({ id });

        if (!whiteboard) {
            return res.status(404).json({ message: 'Whiteboard not found' });
        }

        // Verify access
        const isOwner = whiteboard.ownerId === userId;
        const isCollaborator = whiteboard.collaboratorIds?.includes(userId);

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({ message: 'Access denied' });
        }

        whiteboard.data = data;
        const updatedWhiteboard = await whiteboardRepository.save(whiteboard);

        res.json(updatedWhiteboard);
    } catch (error) {
        console.error('Error saving whiteboard:', error);
        res.status(500).json({ message: 'Error saving whiteboard' });
    }
};

export const deleteWhiteboard = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.sub;

        const whiteboard = await whiteboardRepository.findOneBy({ id });

        if (!whiteboard) {
            return res.status(404).json({ message: 'Whiteboard not found' });
        }

        if (whiteboard.ownerId !== userId) {
            return res.status(403).json({ message: 'Only the owner can delete this whiteboard' });
        }

        await whiteboardRepository.remove(whiteboard);
        res.json({ message: 'Whiteboard deleted successfully' });
    } catch (error) {
        console.error('Error deleting whiteboard:', error);
        res.status(500).json({ message: 'Error deleting whiteboard' });
    }
};
