import { Router, type Request, type Response } from "express";
import prisma from "@repo/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { generateRoomId } from "../utils/generateRoomId";

const router = Router();

router.use(requireAuth);

router.get("/:friendId", async (req: Request, res: Response) => {
    try {
        const MESSAGES_PER_PAGE = 30;

        const userId = req.user!.sub;
        const friendId = req.params.friendId as string;

        const roomId = generateRoomId(userId, friendId);

        const [friendship, friend] = await prisma.$transaction([
            prisma.friendship.findFirst({
                where: {
                    OR: [
                        { userId: userId, friendId: friendId },
                        { userId: friendId, friendId: userId },
                    ],
                },
                select: { id: true },
            }),

            prisma.user.findUnique({
                where: { id: friendId },
                select: { name: true, image: true, email: true },
            }),
        ]);

        if (!friendship) {
            res.status(403).json({ success: false, error: "Not friends with this user" });
            return;
        }

        if (!friend) {
            res.status(404).json({ success: false, error: "Friend not found" });
            return;
        }


        const room = await prisma.room.upsert({
            where: { id: roomId },

            create: {
                id: roomId,
                isGroup: false,
                members: {
                    create: [{ userId: userId }, { userId: friendId }],
                },
            },

            update: {},

            include: {
                messages: {
                    orderBy: { createdAt: "asc" },
                    take: MESSAGES_PER_PAGE,
                    select: {
                        id: true,
                        senderId: true,
                        content: true,
                        createdAt: true,
                    },
                },
            },
        });

        res.json({ success: true, data: { messages: room.messages, user: friend } });
    } catch (error) {
        console.error("[GET /chat/:friendId]", error);
        res.status(500).json({ success: false, error: "Something went wrong" });
    }
});



export default router;