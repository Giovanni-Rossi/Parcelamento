
class Parcela {
    dataVencimento: Date

    constructor(dataVencimento: Date){
        this.dataVencimento = dataVencimento
    }


}

class GeradorParcela{
    dataCompra: Date
    dataEntrega:Date
    eInadimplente: boolean
    parcelas: Array<Parcela>

    constructor(dataCompra: Date, dataEntrega: Date, eInadimplente: boolean)
    {
        this.eInadimplente = eInadimplente 
        this.dataCompra = dataCompra
        this.dataEntrega = dataEntrega
        this.parcelas = []
    }
    public isDiaUtil(data: Date): Date {
        const diaSemana = data.getDay()
        let novaData = new Date(data)
        // sábado (6) -> avança 2 dias para segunda
        if (diaSemana === 6) {
            novaData.setDate(novaData.getDate() + 2)
        }
        // domingo (0) -> avança 1 dia para segunda
        if (diaSemana === 0) {
            novaData.setDate(novaData.getDate() + 1)
        }
        return novaData
    }

    public setPrimeiraDataVencimento(dataCompra: Date): void{
        let primeiraData = new Date()
        primeiraData.setDate(dataCompra.getDate() + 2)
        primeiraData = this.isDiaUtil(primeiraData)
        let newParcela: Parcela = new Parcela(primeiraData)
        this.parcelas.push(newParcela)
    }
    private resolveDiaVencimento(diaCompra: number): number {
        // caso dia 1 e 5
        if (diaCompra >= 1 && diaCompra <= 5) return 5
        // caso dia 6 e 10
        if (diaCompra >= 6 && diaCompra <= 10) return 10
        // caso dia 11 e 20
        if (diaCompra >= 11 && diaCompra <= 20) return 20
        // caso dia 21 e 31
        return 5
    }

    public resolveParcela(mes: number, ano: number): Date {
        const diaVencimento = this.resolveDiaVencimento(this.dataCompra.getDate())
        const novaData = new Date(ano, mes, diaVencimento)
        return this.isDiaUtil(novaData)
    }

    public generateParcelas(): void {
        // primeira parcela = dataCompra + 2 dias
        this.setPrimeiraDataVencimento(this.dataCompra)
        const primeiraParcela = this.parcelas[0]!.dataVencimento

        // se a primeira parcela vence nos últimos 10 dias do mês,
        // a segunda parcela vence 2 meses após, senão 1 mês
        const diasNoMes = new Date(primeiraParcela.getFullYear(), primeiraParcela.getMonth() + 1, 0).getDate()
        const nosUltimosDezDias = primeiraParcela.getDate() > (diasNoMes - 10)
        const mesOffset = nosUltimosDezDias ? 2 : 1

        // conta quantas parcelas já vencem após a entrega
        let parcelasAposEntrega = 0
        if (primeiraParcela > this.dataEntrega) parcelasAposEntrega++

        let mesAtual = primeiraParcela.getMonth() + mesOffset
        let anoAtual = primeiraParcela.getFullYear()

        while (parcelasAposEntrega < 3) {
            const dataVenc = this.resolveParcela(mesAtual, anoAtual)

            // se for inadimplente, não gera parcelas além da data da compra
            if (this.eInadimplente && dataVenc > this.dataCompra) break

            this.parcelas.push(new Parcela(dataVenc))
            if (dataVenc > this.dataEntrega) parcelasAposEntrega++

            mesAtual++
        }
    }
}

// testes

// testando isDiaUtil com sábado
const gTeste = new GeradorParcela(new Date(2024, 0, 1), new Date(2024, 6, 1), false)
const sabado = new Date(2024, 2, 16) // 16/03/2024 é sábado
console.log('sabado vira segunda (esperado 18):', gTeste.isDiaUtil(sabado).getDate())

// testando isDiaUtil com domingo
const domingo = new Date(2024, 2, 17) // 17/03/2024 é domingo
console.log('domingo vira segunda (esperado 18):', gTeste.isDiaUtil(domingo).getDate())

// testando isDiaUtil com dia útil
const segunda = new Date(2024, 2, 18) // 18/03/2024 é segunda
console.log('dia útil não muda (esperado 18):', gTeste.isDiaUtil(segunda).getDate())

// testando resolveParcela para cada faixa de dia de compra
const g1 = new GeradorParcela(new Date(2024, 0, 3), new Date(2024, 6, 1), false)
console.log('compra dia 3, vencimento (esperado 5):', g1.resolveParcela(1, 2024).getDate())

const g2 = new GeradorParcela(new Date(2024, 0, 8), new Date(2024, 6, 1), false)
console.log('compra dia 8, vencimento (esperado 10):', g2.resolveParcela(1, 2024).getDate())

const g3 = new GeradorParcela(new Date(2024, 0, 15), new Date(2024, 6, 1), false)
console.log('compra dia 15, vencimento (esperado 20):', g3.resolveParcela(1, 2024).getDate())

const g4 = new GeradorParcela(new Date(2024, 0, 25), new Date(2024, 6, 1), false)
console.log('compra dia 25, vencimento (esperado 5):', g4.resolveParcela(2, 2024).getDate())

// compra 14/03/2024 (quinta) + 2 = 16/03 (sábado) deve virar segunda 18/03
const g5 = new GeradorParcela(new Date(2024, 2, 14), new Date(2024, 6, 1), false)
g5.generateParcelas()
console.log('primeira parcela cai em dia útil (esperado 18):', g5.parcelas[0]!.dataVencimento.getDate())

// primeira parcela no meio do mês, segunda deve ser no mês seguinte
const g6 = new GeradorParcela(new Date(2024, 0, 8), new Date(2024, 2, 1), false)
g6.generateParcelas()
console.log('segunda parcela no mês seguinte à primeira (esperado true):',
    g6.parcelas[1]!.dataVencimento.getMonth() === g6.parcelas[0]!.dataVencimento.getMonth() + 1)

// compra dia 28, primeira parcela cai nos últimos 10 dias, segunda deve pular 2 meses
const g7 = new GeradorParcela(new Date(2024, 0, 28), new Date(2024, 3, 1), false)
g7.generateParcelas()
console.log('segunda parcela 2 meses após a primeira (esperado true):',
    g7.parcelas[1]!.dataVencimento.getMonth() === g7.parcelas[0]!.dataVencimento.getMonth() + 2)

// todas as parcelas da segunda em diante devem ter o mesmo dia
const g8 = new GeradorParcela(new Date(2024, 0, 8), new Date(2024, 2, 1), false)
g8.generateParcelas()
const dias = g8.parcelas.slice(1).map(p => p.dataVencimento.getDate())
console.log('mesmo dia de vencimento da 2ª parcela em diante (esperado true):', dias.every(d => d === dias[0]))

// deve gerar parcelas suficientes para ter 3 após a data de entrega
const g9 = new GeradorParcela(new Date(2024, 0, 8), new Date(2024, 2, 15), false)
g9.generateParcelas()
const aposEntrega = g9.parcelas.filter(p => p.dataVencimento > new Date(2024, 2, 15))
console.log('3 parcelas após a data de entrega (esperado 3):', aposEntrega.length)

// cliente inadimplente não deve ter parcelas após a data da compra
const dataCompra = new Date(2024, 0, 8)
const g10 = new GeradorParcela(dataCompra, new Date(2024, 2, 15), true)
g10.generateParcelas()
const ultrapassam = g10.parcelas.filter(p => p.dataVencimento > dataCompra)
console.log('inadimplente sem parcelas além da data da compra (esperado 0):', ultrapassam.length)
