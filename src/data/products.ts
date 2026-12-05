export type Category =
  | "jeans"
  | "blusas-e-tops"
  | "moda-feminina"
  | "upcycling"
  | "personalizadas"
  | "sob-medida";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  categoryLabel: string;
  collection?: string;
  price: number;
  sizes: string[];
  colors: string[];
  stock?: number;
  image: string;
  imageUrls?: string[];
  imageAlt: string;
  description: string;
  originalCaption?: string;
  details: string[];
  availability: "sob-consulta";
  isDemo?: boolean;
  featured?: boolean;
  isNew?: boolean;
};

export const categories: { slug: Category; name: string; description: string }[] = [
  { slug: "jeans", name: "Jeans", description: "Novas formas para um clássico." },
  { slug: "blusas-e-tops", name: "Blusas & tops", description: "Detalhes que fazem a diferença." },
  { slug: "moda-feminina", name: "Moda feminina", description: "Peças autorais para vestir sua história." },
  { slug: "upcycling", name: "Upcycling", description: "O novo começo de uma peça." },
  { slug: "personalizadas", name: "Personalizadas", description: "Feitas para ter a sua assinatura." },
  { slug: "sob-medida", name: "Sob medida", description: "Uma criação pensada para você." },
];

export const products: Product[] = [
  {
    id: "demo-jaqueta-reencontro",
    slug: "jaqueta-reencontro",
    name: "Jaqueta Reencontro",
    category: "upcycling",
    categoryLabel: "Upcycling",
    price: 489,
    sizes: ["P", "M", "G"],
    colors: ["Índigo", "Azul claro"],
    image: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Jaqueta jeans em composição editorial",
    description: "Uma peça demonstrativa que celebra o denim e a beleza de criar de novo.",
    details: ["Exemplo ilustrativo de upcycling", "Acabamento e composição a confirmar", "Disponibilidade sob consulta"],
    availability: "sob-consulta",
    featured: true,
    isNew: true,
  },
  {
    id: "demo-top-luz",
    slug: "top-luz",
    name: "Top Luz",
    category: "blusas-e-tops",
    categoryLabel: "Blusas & tops",
    price: 229,
    sizes: ["P", "M", "G"],
    colors: ["Off-white", "Preto"],
    image: "https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Top feminino em fotografia de moda",
    description: "Uma proposta delicada para mostrar como a coleção pode ganhar forma.",
    details: ["Produto demonstrativo", "Tecido e medidas a confirmar", "Disponibilidade sob consulta"],
    availability: "sob-consulta",
    featured: true,
  },
  {
    id: "demo-vestido-entrelinhas",
    slug: "vestido-entrelinhas",
    name: "Vestido Entrelinhas",
    category: "moda-feminina",
    categoryLabel: "Moda feminina",
    price: 579,
    sizes: ["P", "M", "G"],
    colors: ["Areia", "Preto"],
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Vestido feminino em editorial de moda",
    description: "Silhueta atemporal apresentada como referência para uma criação autoral.",
    details: ["Produto demonstrativo", "Modelagem e materiais a confirmar", "Disponibilidade sob consulta"],
    availability: "sob-consulta",
    featured: true,
    isNew: true,
  },
  {
    id: "demo-calca-nova-pele",
    slug: "calca-nova-pele",
    name: "Calça Nova Pele",
    category: "jeans",
    categoryLabel: "Jeans",
    price: 369,
    sizes: ["36", "38", "40", "42"],
    colors: ["Azul médio", "Preto"],
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Calça jeans em look editorial",
    description: "Uma peça demonstrativa de denim com espaço para novas possibilidades.",
    details: ["Produto demonstrativo", "Tecido e modelagem a confirmar", "Disponibilidade sob consulta"],
    availability: "sob-consulta",
    featured: true,
  },
  {
    id: "demo-blusa-ponto-de-luz",
    slug: "blusa-ponto-de-luz",
    name: "Blusa Ponto de Luz",
    category: "personalizadas",
    categoryLabel: "Personalizadas",
    price: 319,
    sizes: ["P", "M", "G"],
    colors: ["Champagne", "Preto"],
    image: "https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Blusa com detalhe delicado em imagem editorial",
    description: "Uma referência demonstrativa para imaginar detalhes feitos à mão.",
    details: ["Produto demonstrativo", "Pedrarias e acabamento a definir", "Disponibilidade sob consulta"],
    availability: "sob-consulta",
    featured: true,
  },
  {
    id: "demo-conjunto-presenca",
    slug: "conjunto-presenca",
    name: "Conjunto Presença",
    category: "sob-medida",
    categoryLabel: "Sob medida",
    price: 699,
    sizes: ["Sob medida"],
    colors: ["Cru", "Preto"],
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=85",
    imageAlt: "Look feminino em composição de moda",
    description: "Exemplo de conjunto para apresentar a possibilidade de uma criação sob medida.",
    details: ["Produto demonstrativo", "Valor e prazo dependem do projeto", "Disponibilidade sob consulta"],
    availability: "sob-consulta",
    isNew: true,
  },
];

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}
