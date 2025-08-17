import React from 'react';
import Head from 'next/head';

const tools = [
  {
    title: 'Tableau de bord',
    icon: '📊',
    color: 'bg-blue-400',
    link: '/dashboard',
  },
  {
    title: 'Compteur de calories',
    icon: '🍽️',
    color: 'bg-green-400',
    link: '/calories',
  },
  {
    title: 'Journal alimentaire',
    icon: '📖',
    color: 'bg-yellow-400',
    link: '/journal',
  },
  {
    title: 'Mes Bilans',
    icon: '✅',
    color: 'bg-cyan-300',
    link: '/bilans',
  },
  {
    title: 'Message',
    icon: '💬',
    color: 'bg-cyan-500',
    link: '/messages',
  },
  {
    title: 'Contacter nutritionniste',
    icon: '👩‍⚕️',
    color: 'bg-green-600',
    link: '/nutritionniste',
  },
];

export default function Profile() {
  return (
    <>
      <Head>
        <title>La boîte à outils complète pour suivre votre forme !</title>
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 flex flex-col items-center">
        <header className="w-full py-8 text-center">
          <h1 className="text-4xl font-bold text-brown-700 mb-2">
            La boîte à outils complète pour suivre votre forme !
          </h1>
          <div className="text-lg font-semibold text-gray-800 mb-2">
            7 outils sont là pour vous aider :
          </div>
          <ul className="text-gray-600 mb-2">
            <li>à vous sentir bien, à effectuer votre suivi minceur ou fitness,</li>
            <li>à avoir une alimentation équilibrée et adaptée à votre mode de vie et votre corps,</li>
            <li>et à garder ou retrouver de l'énergie.</li>
          </ul>
          <div className="font-bold text-green-700 mt-2">
            Bon suivi et bonne forme !
          </div>
        </header>
        <main className="w-full flex flex-col items-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-8 max-w-5xl w-full px-4">
            {tools.map((tool) => (
              <a
                key={tool.title}
                href={tool.link}
                className={`rounded-2xl shadow-lg flex flex-col items-center py-8 transition hover:scale-105 ${tool.color}`}
                style={{ minHeight: 200 }}
              >
                <span className="text-6xl mb-4">{tool.icon}</span>
                <div className="text-lg font-semibold text-gray-900">{tool.title}</div>
              </a>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
