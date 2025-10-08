/*========== Header ================*/
export const headerJsx = (header) => {
  return (
    <h2>{header}</h2>
  )
}

/*========== Listing ================*/
export const listJsx = (listArr) => {

  return (
    <div>
      <ul>
        {
          listArr.map((elem,index) => {
            return (
              <li key={index}>{elem}</li>
            )
          })
        }
      </ul>
    </div>
  )

}