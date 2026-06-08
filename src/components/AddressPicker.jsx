import { useState, useRef } from "react";
import Select from "react-select";
import axios from "axios";

export default function AddressPicker({
  value,
  onChange,
  label = "Alamat Lengkap",
}) {
  const [addressOptions, setAddressOptions] = useState([]);
  const [isManualInput, setIsManualInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchTimeout = useRef(null);

  const handleSearch = (inputValue) => {
    if (!inputValue || inputValue.length < 3) return;

    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const response = await axios.get(
          "https://nominatim.openstreetmap.org/search",
          {
            params: {
              q: inputValue,
              format: "json",
              addressdetails: 1,
              limit: 5,
              countrycodes: "id",
              email: "reshare_app@gmail.com",
            },
          },
        );

        const options = response.data.map((place) => ({
          label: place.display_name,
          value: place.display_name,
          lat: parseFloat(place.lat),
          lon: parseFloat(place.lon),
        }));

        setAddressOptions(options);
      } catch (err) {
        console.error("Gagal mengambil data alamat:", err);
        setAddressOptions([]);
      } finally {
        setIsLoading(false);
      }
    }, 800);
  };

  const handleSelectAddress = (option) => {
    if (!option) {
      onChange && onChange("", null);
      return;
    }
    const coords = option.lat && option.lon ? [option.lat, option.lon] : null;
    onChange && onChange(option.label, coords);
    setIsManualInput(false);
  };

  const handleManualInput = (e) => {
    onChange && onChange(e.target.value, null);
  };

  const selectValue = value ? { label: value, value: value } : null;

  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ fontWeight: 600, marginBottom: 8, display: "block" }}>
        {label}
      </label>

      {!isManualInput ? (
        <>
          <Select
            value={selectValue}
            onInputChange={(val, { action }) => {
              if (action === "input-change") {
                handleSearch(val);
              }
              return val;
            }}
            onChange={handleSelectAddress}
            options={addressOptions}
            isLoading={isLoading}
            placeholder="Ketik untuk mencari alamat..."
            noOptionsMessage={() => "Tidak ada hasil"}
            isClearable
            styles={{
              control: (base) => ({
                ...base,
                borderRadius: 10,
                padding: 6,
                borderColor: "#d1d5db",
              }),
            }}
          />
          <button
            type="button"
            onClick={() => setIsManualInput(true)}
            style={{
              marginTop: 8,
              color: "#2196f3",
              fontSize: 13,
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
            }}>
            Tidak menemukan alamat? Tulis manual
          </button>
        </>
      ) : (
        <>
          <textarea
            value={value || ""}
            onChange={handleManualInput}
            placeholder="Tulis alamat lengkap Anda..."
            style={{
              width: "100%",
              padding: 12,
              borderRadius: 10,
              border: "1px solid #d1d5db",
              fontSize: 14,
              minHeight: 80,
              resize: "vertical",
            }}
          />
          <button
            type="button"
            onClick={() => setIsManualInput(false)}
            style={{
              marginTop: 8,
              color: "#2196f3",
              fontSize: 13,
              background: "none",
              border: "none",
              cursor: "pointer",
              textDecoration: "underline",
            }}>
            Kembali ke pencarian alamat
          </button>
        </>
      )}
    </div>
  );
}
