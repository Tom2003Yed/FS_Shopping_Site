import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const categories = [
  {
    name: "Milk",
    to: "/milk",
    description: "Fresh dairy and milk products",
    imageUrl:
      "https://media.istockphoto.com/id/1299861518/photo/kaliningrad-russia-milk-products-on-shelves-of-supermarket.jpg?s=612x612&w=0&k=20&c=tdkV-I88yUvhqPDftouEwlzZcAQwAPaD5aXYW3frrvQ=",
  },
  {
    name: "Meat",
    to: "/meat",
    description: "Fresh cuts and poultry",
    imageUrl:
      "https://assets.clevelandclinic.org/transform/37277655-04cc-4296-9ba2-54b9ba9c8811/various-raw-Red-Meats-1315903639-967x544-1_jpg",
  },
  {
    name: "Vegetables",
    to: "/vegetables",
    description: "Farm-fresh vegetables",
    imageUrl:
      "https://media.istockphoto.com/id/1542614865/photo/man-shopping-vegetables-in-groceries-store.jpg?s=612x612&w=0&k=20&c=e4cvmZDGoWJjzfzzAX4CMwU-xmxjUxJ1cRa5GUU3yFo=",
  },
  {
    name: "Fruits",
    to: "/fruits",
    description: "Seasonal fruits",
    imageUrl:
      "https://www.news-medical.net/images/Article_Images/ImageForArticle_14459_1718253799749257.jpg",
  },
];

function HomePage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6 text-slate-800">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
        {user && <p className="mt-1 text-sm text-slate-600">Welcome, {user.email}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.to}
            to={category.to}
            className="group flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow"
          >
            <div>
              <img
                src={category.imageUrl}
                alt={category.name}
                loading="lazy"
                className="h-36 w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              <div className="p-5 pb-0">
                <h2 className="text-base font-medium text-slate-900">{category.name}</h2>
                <p className="mt-1 text-sm text-slate-500">{category.description}</p>
              </div>
            </div>
            <span className="mt-4 px-5 pb-5 text-sm font-medium text-slate-700">Browse →</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default HomePage;