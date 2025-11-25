import { Request, Response } from 'express';
import nodemailer from 'nodemailer';

// Create a test account for development (Ethereal)
// In production, use real SMTP credentials
let transporter: nodemailer.Transporter;

nodemailer.createTestAccount().then((account) => {
    transporter = nodemailer.createTransport({
        host: account.smtp.host,
        port: account.smtp.port,
        secure: account.smtp.secure,
        auth: {
            user: account.user,
            pass: account.pass,
        },
    });
    console.log('Email service initialized (Ethereal Mock)');
});

export const sendInvite = async (req: Request, res: Response) => {
    const { email, sessionId } = req.body;

    if (!email || !sessionId) {
        return res.status(400).json({ error: 'Email and Session ID are required' });
    }

    const inviteLink = `http://localhost:3000/board/${sessionId}`;

    try {
        const info = await transporter.sendMail({
            from: '"DrawLab" <no-reply@drawlab.com>',
            to: email,
            subject: 'Join my Whiteboard Session!',
            text: `You have been invited to collaborate on a whiteboard. Click here to join: ${inviteLink}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                    <h2 style="color: #4f46e5;">DrawLab Invitation</h2>
                    <p>You have been invited to collaborate on a whiteboard session.</p>
                    <a href="${inviteLink}" style="display: inline-block; padding: 10px 20px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">Join Session</a>
                    <p style="margin-top: 20px; font-size: 12px; color: #888;">Link: ${inviteLink}</p>
                </div>
            `,
        });

        console.log('Message sent: %s', info.messageId);
        console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

        res.status(200).json({ message: 'Invitation sent successfully', previewUrl: nodemailer.getTestMessageUrl(info) });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Failed to send invitation' });
    }
};
