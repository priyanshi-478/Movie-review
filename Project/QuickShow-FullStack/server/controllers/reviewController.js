import Review from "../models/Review.js";
import { clerkClient } from "@clerk/express";

export const addReview = async (req, res) => {
    try {
        const { movieId, rating, comment } = req.body;
        const { userId } = req.auth();

        if (!userId) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        const user = await clerkClient.users.getUser(userId);
        const userName = user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.username || "User";

        const review = new Review({
            movieId,
            userId,
            userName: userName.trim(),
            rating,
            comment
        });

        await review.save();
        res.json({ success: true, message: "Review added successfully" });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};

export const getReviews = async (req, res) => {
    try {
        const { movieId } = req.params;
        const reviews = await Review.find({ movieId }).sort({ createdAt: -1 });
        res.json({ success: true, reviews });
    } catch (error) {
        console.error(error);
        res.json({ success: false, message: error.message });
    }
};
