async function main() {
  const response = await fetch("http://localhost:3000/api/auth/sign-in/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Origin": "http://localhost:3000", 
    },
    body: JSON.stringify({
      email: "admin@example.com",
      password: "password123",
    }),
  });

  console.log("Status:", response.status);
  const text = await response.text();
  console.log("Body:", text);
}

main();
