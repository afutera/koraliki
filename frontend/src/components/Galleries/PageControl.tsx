export default function PageControl({current, pageCount, onChangePage}:{current: number, pageCount: number, onChangePage: (page: number)=>Promise<void>}){

    const onClickFirst =()=>{
        onChangePage(1)
    }
    const onClickLast =()=>{
        onChangePage(pageCount)
    }
    const onClickPrev =()=>{
        onChangePage(Math.max(1,current-1))
    }
    const onClickNext =()=>{
        onChangePage(Math.max(1,Math.min(pageCount,current+1)))
    }


    return (<div className="row justify-content-center my-1">
        <span className="pageControl">
            <button className="btn btn-outline-secondary" onClick = {onClickFirst}> Pierwsza</button>
            <button className="btn btn-outline-secondary" disabled={current<=1} onClick = {onClickPrev}> &lt;</button>
            <span className="d-inline-block align-middle mx-2">Strona {current} z {pageCount}</span>
            <button className="btn btn btn-outline-secondary" disabled={current>=pageCount || pageCount<=1} onClick = {onClickNext}> &gt;</button>
            <button className="btn btn-outline-secondary" onClick = {onClickLast}> Ostatnia</button>
    </span></div>)
}