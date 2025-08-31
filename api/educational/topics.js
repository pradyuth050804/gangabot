export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const topics = [
    {
      id: "pollution",
      title: "River Pollution",
      icon: "fas fa-water",
      description: "Learn about water pollution and its effects on aquatic life",
      quickQuestion: "💧 Why is Ganga polluted?"
    },
    {
      id: "waste-management", 
      title: "Waste Management",
      icon: "fas fa-recycle",
      description: "Discover how to reduce, reuse, and recycle for cleaner rivers",
      quickQuestion: "♻️ How can I help clean rivers?"
    },
    {
      id: "conservation",
      title: "Conservation",
      icon: "fas fa-seedling", 
      description: "Explore ways to protect and preserve our water resources",
      quickQuestion: "🌱 What is Namami Gange?"
    },
    {
      id: "aquatic-life",
      title: "Aquatic Life",
      icon: "fas fa-fish",
      description: "Meet the amazing creatures that call our rivers home",
      quickQuestion: "🐟 Tell me about river animals"
    }
  ];

  const gangaFacts = [
    { label: "Length", value: "2,525 km", color: "ganga-blue" },
    { label: "States Covered", value: "11 States", color: "ganga-green" },
    { label: "Population Served", value: "400 Million", color: "secondary" }
  ];

  res.json({ topics, gangaFacts });
}