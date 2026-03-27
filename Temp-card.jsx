export const TempCard = ({ title, temp, row }) => {
  var value = temp;
  var soakingLimit = 50;
  var mixingLimit = 70;
  var dryingLimit = 40;
  if (row === "Limit") {
    if (title === "Soaking Temp") {
      temp = soakingLimit;
    } else if (title === "Mixing Temp") {
      temp = mixingLimit;
    } else if (title === "Drying Temp") {
      temp = dryingLimit;
    }
  }
  return (
    <div className="cards temp-card">
      <p className="temp-title">{title}</p>
      <p className={row === "Limit" ? "limit" : "temp-value"}>{temp}°C</p>
    </div>
  );
};
