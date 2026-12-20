import ListingForm from '../components/ListingForm';

export default function Sell() {
  return (
    <div className="wrap narrow section">
      <h1 className="page-title">Sell an item</h1>
      <p className="lead small">Add a clear photo and an honest description. Buyers will contact you through Isoko.</p>
      <ListingForm />
    </div>
  );
}
