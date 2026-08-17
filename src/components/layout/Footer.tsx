const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="container-app py-6 text-center text-sm text-gray-500">
        © {year} MyApp. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
