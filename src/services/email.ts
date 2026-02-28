interface SendEmail {
  email: string;
  fullName: string;
}

export async function sendBirthdayEmail({email, fullName}: SendEmail) {
  const API_URL = 'https://email-service.digitalenvision.com.au/send-email';
  const message = `Hey, ${fullName} it’s your birthday`

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      message
    }),
  });

  if (res.ok) {
    console.log("email sent successfully");
  }

  if (res.status === 400) {
    console.log("Invalid input");
  }

  if (res.status === 500) {
    console.log("Server error");
  }
}
