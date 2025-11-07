import Image from "next/image";
import SearchIcon from "../../public/images/staking/searchIcon.png";
import filter from "../../public/images/staking/filter.png";
import sort from "../../public/images/staking/sort.png";
import styles from "../styles/tabs.module.css";
import { useState } from "react";

// do the low to high/high to low resort function in the front end, no extra api call for that, for filter/text ok do api call

function FilterContainer(props) {
  let filtersArray = ["Latest","Raffle","Merch"]; //when adding new items here test search function
  const filterCheckboxes = props.filterCheckboxes;
  return (
    <form onChange={() => filtersChanged(event, props)}>
      {filtersArray.map((filter) => {
        return (
          <label key={filter}>
            <input type="checkbox" value={filter.replace(" ","_")} defaultChecked={filterCheckboxes.filterCheckboxes?.[filter.replace(" ","_")]} />
            <span></span>
            {filter}
          </label>
        );
      })}
    </form>
  );
}

function filtersChanged(event, props) {
  const setFilterCheckboxes = props.setFilterCheckboxes;
  setFilterCheckboxes((prevState) => ({
    filterCheckboxes: {
      ...prevState.filterCheckboxes, // keep all other key-value pairs
      [event.target.value]: event.target.checked, // update the value of specific key
    },
  }));
}
function Filter(props) {
  const [toggleFilter, setToggleFilter] = useState(false);
  const { filterCheckboxes, setFilterCheckboxes } = props.props;
  function filterToggle(event) {
    event.preventDefault();
    if (toggleFilter) {
      setToggleFilter(false);
    } else {
      setToggleFilter(true);
    }
  }

  return (
    <span className={styles.FilterContainer}>
      <button onClick={(event) => filterToggle(event)}>
        <Image alt="" src={filter} width="16" height="16" />
        Filter
      </button>
      {toggleFilter && <FilterContainer filterCheckboxes={filterCheckboxes} setFilterCheckboxes={setFilterCheckboxes} />}
    </span>
  );
}
export default function SearchFormStaking(props) {
  const setSearch = props?.setSearch;

  const lowOrHighFirst = props?.lowOrHighFirst;
  const setLowOrHighFirst = props?.setLowOrHighFirst;
  const [buttonText, setButtonText] = useState("High to low");

  function sortFunc(event) {
    event.preventDefault();
    if (lowOrHighFirst === "low") {
      setLowOrHighFirst("high");
      setButtonText("High to low");
    } else {
      setLowOrHighFirst("low");
      setButtonText("Low to high");
    }
  }

  return (
    <div className={styles.searchFormStaking}>
      <div>
        <input type="text" name="search" placeholder="Search..." onChange={(e) => setSearch(e.target.value)} />
        <Image alt="" src={SearchIcon} />
      </div>
      <div>
        <Filter props={props} />

        <button onClick={(event) => sortFunc(event)}>
          <Image alt="" src={sort} width="16" height="16" />
          {buttonText}
        </button>
      </div>
    </div>
  );
}
