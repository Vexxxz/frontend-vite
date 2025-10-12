import GeocoderAutocomplete from "@geoapify/react-geocoder-autocomplete";
import "@geoapify/geocoder-autocomplete/styles/minimal.css";

const GeoapifyAutocomplete = ({ onSelect }) => (
  <GeocoderAutocomplete
    placeholder="Cari alamat..."
    apiKey="YOUR_GEOAPIFY_API_KEY"
    onSelect={onSelect}
    lang="id"
    limit={5}
    type="address"
    debounceDelay={300}
    className="w-full"
  />
);

export default GeoapifyAutocomplete;
