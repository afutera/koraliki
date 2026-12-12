import decode from "../src/utils/PatternJsonDecoder.ts"
import assert from "node:assert"

function getExamplePattern():any{
    return {_id:"111111111111111111111111",title:"test",isPublic:false, colors:[{
        idInPalettes:"222222222222222222222222", index:0, rgb:"#ffffff", needsBorder:true, name:"bialy"
    }], beads:{"0":0}, pictures:[]}
}


describe("PatternJsonDecoder",function(){
    describe("decode",function(){
        it("OK",function(){
            const pattern=getExamplePattern()
            const json = JSON.stringify(pattern)
            const result = decode(json)
            assert(!(result instanceof Error))
            assert.equal(pattern._id,result._id)
            assert.equal(pattern.title,result.title)
            assert.equal(pattern.isPublic,result.isPublic)
            assert.deepEqual(pattern.colors,result.colors)
            assert(result.beads.has("0"),"brak koralika we wzorze")
            assert.equal(pattern.beads["0"],result.beads.get("0"))
            assert.equal(0,result.pictures.length)
        })
        it("całkiem nieparsowalny JSON",function(){
            const result = decode("aaa")
            assert(Error.isError(result))
        })
        it("błąd walidacji Ajv",function(){
            const pattern=getExamplePattern()
            pattern._id="nie objectid"
            const result = decode(JSON.stringify(pattern))
            assert(Error.isError(result))
            assert(result.message.includes("_id"),`Zamiast błędu poprawności _id zwrócono: ${result.message}`)
        })
        it("nieliczbowe współrzędne koralika",function(){
            const pattern=getExamplePattern()
            pattern.beads["aaa"]=0
            const result = decode(JSON.stringify(pattern))
            assert(Error.isError(result))
            assert.equal("Współrzędna koralika 'aaa' nie jest liczbą całkowitą",result.message)
        })
        it("nieliczbowy kolor koralika",function(){
            const pattern=getExamplePattern()
            pattern.beads["0"]="aaa"
            const result = decode(JSON.stringify(pattern))
            assert(Error.isError(result))
            assert.equal("Indeks koloru koralika na 0 to 'aaa', nie jest liczbą całkowitą",result.message)
        })
        it("nieistniejący kolor koralika",function(){
            const pattern=getExamplePattern()
            pattern.beads["0"]=1
            const result = decode(JSON.stringify(pattern))
            assert(Error.isError(result))
            assert.equal("Koralik na 0 ma nieistniejący kolor",result.message)
        })
        it("nowy obraz ma plik niebędacy indeksem",function(){
            const pattern=getExamplePattern()
            pattern.pictures.push({name:"aaa",url:"aaa",isLocal:true, scale:1,x:0, y:0})
            const result = decode(JSON.stringify(pattern))
            assert(Error.isError(result))
            assert.equal(`Nowy obraz aaa nie wskazuje na żaden plik. \n`,result.message)
        })
        it("istniejący obraz ma złe id",function(){
            const pattern=getExamplePattern()
            pattern.pictures.push({name:"aaa",url:"aaa",isLocal:false, scale:1,x:0, y:0})
            const result = decode(JSON.stringify(pattern))
            assert(Error.isError(result))
            assert.equal(`Nieprawidłowy identyfikator obrazu aaa`,result.message)
        })
    })
})
