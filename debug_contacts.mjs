import { config } from 'dotenv';
config();

const response = await fetch('https://3000-i9vefa9xiw6kj4ts88ya2-65bcfe1b.manusvm.computer/api/trpc/capture.getCaptures?input=%7B%22limit%22%3A100%7D', {
  headers: {
    'Cookie': 'session=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJvcGVuSWQiOiJhNjM2YTIyYy1lNDQ0LTQ5NzYtODJkZi1jNDYwMDJkMGFjYmEiLCJpYXQiOjE3MzI5NTU5NzQsImV4cCI6MTczMzU2MDc3NH0.J5pCYJKjBiLQqV_fXj7Z-QLnTYPxCCxvPfIZxMPPOdQ'
  }
});

const data = await response.json();
console.log('=== DADOS DA API ===');
console.log(JSON.stringify(data, null, 2));

if (data.result?.data) {
  const captures = data.result.data;
  console.log('\n=== ANÁLISE DE CONTATOS ===');
  captures.forEach((cap, idx) => {
    console.log(`\n[${idx + 1}] Captura #${cap.id}`);
    console.log('Contacts:', cap.contacts);
    console.log('Tipo:', typeof cap.contacts);
    console.log('É array?', Array.isArray(cap.contacts));
    if (cap.contacts) {
      console.log('Length:', cap.contacts.length);
      if (cap.contacts.length > 0) {
        console.log('Primeiro contato:', cap.contacts[0]);
      }
    }
  });
}
