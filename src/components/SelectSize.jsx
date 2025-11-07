function Option(props) {
  const { name, amount } = props;
  if (amount === 0) {
    return (
      <option value={name} disabled hidden>
        Size: {name} - Items left: {amount}
      </option>
    );
  }
  return (
    <option value={name}>
      Size: {name}
      {/* Size: {name} - Items left: {amount} */}
    </option>
  );
}

export default function SelectSize(props) {
  const { item, merchItemSize, setMerchItemSize } = props;

  let parsed_Details = JSON.parse(item.tickets_bought);

  return (
    <select
      required
      name="item_size"
      value={merchItemSize || "size"}
      onChange={(e) => {
        setMerchItemSize(e.target.value);
      }}
    >
      <option value="size" disabled hidden>
        Size
      </option>
      {Object.keys(parsed_Details).map((key) => {
        let amount = parsed_Details[key]?.amount;
        return <Option key={key} name={key} amount={amount} />;
      })}
    </select>
  );
}
