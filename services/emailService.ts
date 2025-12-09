import { Prize, User } from '../types';
import { PRIZES } from '../constants';

export const sendVotesViaEmail = async (user: User, selections: Record<string, string>) => {
  const serviceId = process.env.EMAIL_SERVICE_ID;
  const templateId = process.env.EMAIL_TEMPLATE_ID;
  const publicKey = process.env.EMAIL_PUBLIC_KEY;

  if (!serviceId || !templateId || !publicKey) {
    console.warn("EmailJS keys are missing in .env file. Skipping email send.");
    return;
  }

  // Format the votes for the email
  let votesList = '';
  Object.entries(selections).forEach(([prizeId, candidateId]) => {
      const prize = PRIZES.find(p => p.id === prizeId);
      const candidate = prize?.candidates.find(c => c.id === candidateId);
      if (prize && candidate) {
        votesList += `${prize.title}: ${candidate.name}\n`;
      }
  });

  const templateParams = {
    user_name: user.name,
    user_id: user.id,
    votes_summary: votesList,
    timestamp: new Date().toLocaleString()
  };

  try {
    // Using fetch to avoid installing extra dependencies
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        template_params: templateParams
      }),
    });

    if (!response.ok) {
        throw new Error('EmailJS response was not ok: ' + response.statusText);
    }
    console.log("Email sent successfully!");
  } catch (error) {
    console.error('Failed to send email:', error);
    // We don't throw here to avoid blocking the UI flow
  }
};