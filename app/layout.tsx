export const metadata = {
  title: 'EduPilot - Education Management',
  description: 'Manage your homework, lessons, users, and profiles',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, fontFamily: "'Inter', sans-serif", backgroundColor: "#f5f7fa" }}>{children}</body>
    </html>
  )
}
