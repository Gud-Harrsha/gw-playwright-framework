import {test} from 'src/Custom_Fixtures/newfixture'
import * as cheerio from 'cheerio'
import { expect } from 'playwright/test'
import Exam from 'src/utilities/Exam.json'

test("OOS Conflict Resolution", async({page, context, myFixture}) => {

    const apiContext = myFixture.apiContext
    const token = myFixture.csrfToken
    const endpoint = myFixture.endpoint
    const date = myFixture.date
    const newDate = '10/10/2029'

    // Starting an OOS transaction by providing earlier date
    const newChangeResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': date,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': date,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date': newDate,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate': newDate,
            csrfToken: token,
            eventSource: '_refresh_'
        }
    })

            const {cookies} = await apiContext.storageState()
        await page.context().addCookies(cookies)
        await page.goto('https://dev.techieassociates.com/pc/PolicyCenter.do')

    const $newChangeResponseText = cheerio.load(await newChangeResponse.text())
    const changeEffDate = $newChangeResponseText('input[name="StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate"]').attr('value')
    //expect(changeEffDate).toBe('10/15/2029')

    // Click on Next Button to navigate to Policy Info Screen
    const nextResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': date,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': date,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date': newDate,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate': newDate,
            csrfToken: token,
            eventSource: 'StartPolicyChange-StartPolicyChangeScreen-NewPolicyChange_act'
        }
    })

    const $nextResponseText = cheerio.load(await nextResponse.text())
    const message = $nextResponseText('.gw-VerbatimWidget--inner').text()
    //expect(message).toBe('Your Policy Change is an out-of-sequence transaction. There are future transactions at 10/31/2029.')

    const termType = $nextResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType"] option:selected').text()
    const writtendate = $nextResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate"]').attr('value')
    const rateTime = $nextResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time"]').attr('value')
    const rateMeridiem = $nextResponseText('input[type="button"][aria-label="PM"]').attr('value')
    const rateDateAndTime = [writtendate, rateTime, rateMeridiem].join(" ")
    const organization = $nextResponseText('#PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-POROrganization .gw-value-readonly-wrapper').text()
    const producerCode = $nextResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode"] option:selected').attr('value')
    const rateDate = $nextResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate"]').attr('value')

    console.log("termType: ", termType)
    console.log("writtendate: ", writtendate)
    console.log("rateTime: ", rateTime)
    console.log("rateMeridiem: ", rateMeridiem)
    console.log("rateDateAndTime:", rateDateAndTime)
    console.log('organization: ', organization)
    console.log("producerCode: ", producerCode)
    console.log("rateDate: ", rateDate)

    const policyInfoObject = {
        termType,
        writtendate,
        rateTime,
        rateMeridiem,
        rateDateAndTime,
        organization,
        producerCode,
        rateDate
    }    

    // expect(policyInfoObject).toEqual({
    //     termType : 'Annual',
    //     //writtendate: '10/02/2029',//expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/),
    //     //rateTime: '01:20',
    //     //rateMeridiem: 'PM',
    //     //rateDateAndTime: '10/02/2029 01:20 PM', //expect.stringMatching(/^\d{2}\/\d{2}\/\d{4} 01:20 PM$/),
    //     organization: 'Enigma Fire & Casualty',
    //     producerCode: 'ProducerCode:4',
    //     rateDate: expect.stringMatching(/^\d{2}\/\d{2}\/\d{4}$/)
    //})

    //  Click on Next Button to navigate to Dwelling Screen
    const nextToDwellingResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType': termType,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date': writtendate!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate': writtendate!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_date': rateDate!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time': rateTime!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm': rateMeridiem!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate': rateDateAndTime!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer': organization,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode': producerCode!,
            csrfToken: token,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    const $nextToDwellingResponseText = cheerio.load(await nextToDwellingResponse.text())
    const dwellingTitle = $nextToDwellingResponseText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title').text()
    expect(dwellingTitle).toBe('Dwelling')

    const dwellingObject =
    {
    territoryCode : $nextToDwellingResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode"]').attr('value'),
    fireProtectionClass : $nextToDwellingResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass"] option:selected').attr('value') 
    }

    expect(dwellingObject).toEqual({
        territoryCode : '30',
        fireProtectionClass : '1'
    })

    // Click on Next Button to navigate to Dwelling Construction Screen
    const nextToDwellingConstructionResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode': dwellingObject.territoryCode!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass': dwellingObject.fireProtectionClass!,
            csrfToken: token,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    const $nextToDwellingConstructionResponseText = cheerio.load(await nextToDwellingConstructionResponse.text())
    const dwellingConstructionTitle = $nextToDwellingConstructionResponseText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text()
    expect(dwellingConstructionTitle).toBe('Dwelling Construction')

    // Click on Next Button to navigate to Coverages Screen
    const nextToCoveragesResponse = await apiContext.post(endpoint, {
        form : {
            csrfToken: token,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    const $nextToCoveragesResponseText = cheerio.load(await nextToCoveragesResponse.text())
    const coveragesTitle = $nextToCoveragesResponseText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text()
    expect(coveragesTitle).toBe('Coverages')

    const coveragesObject = {
        covACheckbox : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        covAValuationMethod: $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod"] option:selected').text(),
        coInsurance : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance"] option:selected').text(),
        covBCheckbox : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        covBLimitPct : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit"] option:selected').attr('value'),
        
        covCCheckbox : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        
        covCLimitPct : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit"] option:selected').attr('value'),
        covCValuationMethod : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod"] option:selected').attr('value'),
        selfStorageUnits : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits"] option:selected').attr('value'),
        
        covDCheckbox : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        
        covDLimitPct : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit"] option:selected').attr('value'),
        lossOfRentalIncome : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent"]').attr('value'),
        prohibitedUse : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse"] option:selected').attr('value'),
        sectionOneDeductibles : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        allPerils : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value'),
        covECheckbox : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        covELimit : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value'),
        personalInjury : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput"]').attr('value'),
        covFCheckbox : $nextToCoveragesResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value'),
        covFLimit : $nextToCoveragesResponseText('select[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value')
    }

    expect(coveragesObject).toEqual({
        covACheckbox : 'true',
        covAValuationMethod : 'Replacement cost',
        coInsurance : '80%',
        covBCheckbox : 'true',
        covBLimitPct : '10%',
        covCCheckbox : 'true',
        covCLimitPct : '50%',
        covCValuationMethod : 'Replacement Cost',
        selfStorageUnits : '10% of Coverage C',
        covDCheckbox : 'true',
        covDLimitPct : '35%',
        lossOfRentalIncome : 'true',
        prohibitedUse : '45 Days',
        sectionOneDeductibles : 'true',
        allPerils : '$500',
        covECheckbox : 'true',
        covELimit : '$100,000',
        personalInjury : 'true',
        covFCheckbox : 'true',
        covFLimit : '$1,000'
    })

    // Change the value of Coverage A Limit to 100,002
    const covAChangeResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covACheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': Exam.newCovALimit,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': coveragesObject.covAValuationMethod,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': coveragesObject.coInsurance,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covBCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': coveragesObject.covBLimitPct!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covCCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': coveragesObject.covCLimitPct!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': coveragesObject.covCValuationMethod!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': coveragesObject.selfStorageUnits!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': coveragesObject.selfStorageUnits!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covDCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': coveragesObject.covDLimitPct!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent': coveragesObject.lossOfRentalIncome!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse': coveragesObject.prohibitedUse!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.sectionOneDeductibles!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.allPerils!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covECheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.covELimit!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': coveragesObject.personalInjury!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covFCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.covFLimit!,
            csrfToken: token,
            eventSource: '_refresh_'
        }
    })

    const $covAChangeResponseText = cheerio.load(await covAChangeResponse.text())
    const newCovALimit = $covAChangeResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit"]').attr('value')
    expect(newCovALimit).toBe(Exam.newCovALimit)

    // Click on quote Button in Coverages Screen
    const quoteResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covACheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': Exam.newCovALimit,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': coveragesObject.covAValuationMethod,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': coveragesObject.coInsurance,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covBCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': coveragesObject.covBLimitPct!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covCCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': coveragesObject.covCLimitPct!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': coveragesObject.covCValuationMethod!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': coveragesObject.selfStorageUnits!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': coveragesObject.selfStorageUnits!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covDCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': coveragesObject.covDLimitPct!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent': coveragesObject.lossOfRentalIncome!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse': coveragesObject.prohibitedUse!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.sectionOneDeductibles!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.allPerils!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covECheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.covELimit!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': coveragesObject.personalInjury!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covFCheckbox!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.covFLimit!,
            csrfToken: token,
            eventSource: 'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        }
    })

    // const {cookies} = await apiContext.storageState()
    // await context.addCookies(cookies)
    // await page.goto(endpoint)

    const $quoteResponseText = cheerio.load(await quoteResponse.text())
    const error = $quoteResponseText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-_msgs-0-0 .gw-message').text()
    expect(error).toBe('There are out-of-sequence conflicts that must be resolved prior to quoting. Please visit the Policy Review step to resolve the conflicts.')

//     // In Coverages screen, Click on Policy Review wizard step
//     const policyReviewResponse = await apiContext.post(endpoint, {
//         form : {
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covACheckbox!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': Exam.newCovALimit,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': coveragesObject.covAValuationMethod,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': coveragesObject.coInsurance,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covBCheckbox!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': coveragesObject.covBLimitPct!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covCCheckbox!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': coveragesObject.covCLimitPct!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': coveragesObject.covCValuationMethod!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': coveragesObject.selfStorageUnits!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': coveragesObject.selfStorageUnits!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covDCheckbox!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': coveragesObject.covDLimitPct!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent': coveragesObject.lossOfRentalIncome!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse': coveragesObject.prohibitedUse!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.sectionOneDeductibles!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.allPerils!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covECheckbox!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.covELimit!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': coveragesObject.personalInjury!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': coveragesObject.covFCheckbox!,
//             'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': coveragesObject.covFLimit!,
//             csrfToken: token,
//             eventSource: 'PolicyChangeWizard-PolicyReview_act'
//         }
//     })

//     const $policyReviewResponseText = cheerio.load(await policyReviewResponse.text())
//     const policyReview = $policyReviewResponseText('div[id="PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-ttlBar"] div[class="gw-TitleBar--title"]').text()
//     expect(policyReview).toBe('Policy Review')

//     // In Policy Review Screen, click on Change Conflicts Tab
//     const changeConflictsResponse = await apiContext.post(endpoint, {
//         form : {
//             csrfToken: token,
//             eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictsTab_act'
//         }
//     })

//     const $changeConflictsResponseText = cheerio.load(await changeConflictsResponse.text())

//     const conflictsObject = {
        
//         // Items
//         covALimitItem : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-Description .gw-value-readonly-wrapper').text(),
//         covBLimitItem : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-1-Description .gw-value-readonly-wrapper').text(),
//         covCLimitItem : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-2-Description .gw-value-readonly-wrapper').text(),
//         covDLimitItem : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-3-Description .gw-value-readonly-wrapper').text(),

//         // Policy Change Eff. 10/15/2029
//         covALimit : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-NewValue .gw-value-readonly-wrapper').text(),
//         covBLimit : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-1-NewValue .gw-value-readonly-wrapper').text(),
//         covCLimit : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-2-NewValue .gw-value-readonly-wrapper').text(),
//         covDLimit : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-3-NewValue .gw-value-readonly-wrapper').text(),
        
//         // Conflicts
//         covAConflict : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-ConflictValue .gw-value-readonly-wrapper').text(),
//         covBConflict : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-1-ConflictValue .gw-value-readonly-wrapper').text(),
//         covCConflict : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-2-ConflictValue .gw-value-readonly-wrapper').text(),
//         covDConflict : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-3-ConflictValue .gw-value-readonly-wrapper').text(),
        
//         conflictEffDate : $changeConflictsResponseText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-ConflictDate .gw-value-readonly-wrapper').text()
//     }

//     expect(conflictsObject).toEqual({
//         covALimitItem: 'CovA Limit',
//         covBLimitItem: 'CovB Limit',
//         covCLimitItem: 'CovC Limit',
//         covDLimitItem: 'CovD Limit',
//         covALimit: '100,002',
//         covBLimit: '10,000.2',
//         covCLimit: '50,001',
//         covDLimit: '35,000.7',
//         covAConflict: '100,001',
//         covBConflict: '10,000.1',
//         covCConflict: '50,000.5',
//         covDConflict: '35,000.35',
//         conflictEffDate: '10/31/2029' 
//     })

//     const resolutionsObject = {
//         covAResolution : $changeConflictsResponseText('input[name="PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-ShouldOverride"]').attr('value'),
//         covBResolution : $changeConflictsResponseText('input[name="PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-1-ShouldOverride"]').attr('value'),
//         covCResolution : $changeConflictsResponseText('input[name="PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-2-ShouldOverride"]').attr('value'),
//         covDResolution : $changeConflictsResponseText('input[name="PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-3-ShouldOverride"]').attr('value')
//     }

//     expect(resolutionsObject).toEqual({
//         covAResolution: 'true',
//         covBResolution: 'true',
//         covCResolution: 'true',
//         covDResolution: 'true'
//     })

//     // Resolving conflcits
//     const covALimitResponse = await apiContext.post(endpoint, {
//         form : {
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-ShouldOverride': resolutionsObject.covAResolution!,
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-1-ShouldOverride': resolutionsObject.covBResolution!,
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-2-ShouldOverride': resolutionsObject.covCResolution!,
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-3-ShouldOverride': resolutionsObject.covDResolution!,
//             csrfToken: token,
//             eventSource: '_refresh_'
//         }
//     })

//     const $covALimitResponseText = cheerio.load(await covALimitResponse.text())

//     const {cookies} = await apiContext.storageState()
//     await context.addCookies(cookies)
//     await page.goto(endpoint)

//     const submitLocator =  page.locator('div[class="gw-actionable--inner"]')
//     await expect(submitLocator).toBeEnabled()

//     const submitResponse = await apiContext.post(endpoint, {
//         form : {
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-0-ShouldOverride': resolutionsObject.covAResolution!,
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-1-ShouldOverride': resolutionsObject.covBResolution!,
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-2-ShouldOverride': resolutionsObject.covCResolution!,
//             'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-3-ShouldOverride': resolutionsObject.covDResolution!,
//             csrfToken: token,
//             eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-OOSConflictPanelSet-ConflictTableLV-Done_act'
//         }
//     })

//     // Validating that the resolve conflicts error message no longer appears
//     const $submitResponseText = cheerio.load(await submitResponse.text())
//     const htmlBody = $submitResponseText('body').text()
//     expect(htmlBody).not.toContain('There are out-of-sequence conflicts that must be resolved prior to quoting. Please visit the Policy Review step to resolve the conflicts.')

//     // In Policy Review Screen, click on Policy Review Tab
//     const clickPolicyReviewResponse = await apiContext.post(endpoint, {
//         form : {
//             csrfToken: token,
//             eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-PolicyReviewTab_act'
//         }
//     })

//     const $clickPolicyReviewResponseText = cheerio.load(await clickPolicyReviewResponse.text())
//     const oosEffDate = $nextResponseText('div[id="PolicyChangeWizard-JobWizardInfoBar"] div[id="PolicyChangeWizard-JobWizardInfoBar-EffectiveDate"] div[class="gw-label"]').text()
//     expect(oosEffDate).toBe('Effective: 10/15/2029')
//     const oosCovALimit = $clickPolicyReviewResponseText('div[id="PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-0-PolicyLineSummaryPanelSet-SectionICoverageLV-CoverageSummaryLV-0-0-term"] div[class="gw-value-readonly-wrapper"]').text()
//     expect(oosCovALimit).toBe('100,002')

//     // In Policy Review Screen, Click on Quote Button
//     const reQuoteResponse = await apiContext.post(endpoint, {
//         form : {
//             csrfToken: token,
//             eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
//         }
//     })


//     const $reQuoteResponseText = cheerio.load(await reQuoteResponse.text())
//     const quoteScreenObject = {
//         jobStatus : $reQuoteResponseText('div[id="PolicyChangeWizard-JobWizardInfoBar-JobLabel"] div[class="gw-label"]').text(),
//         policyPeriod : $reQuoteResponseText('div[id="PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-Quote_SummaryDV-PolicyPeriod"] div[class="gw-value-readonly-wrapper"]').text(),
//         oosPremium : $reQuoteResponseText('div[id="PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-RatingCumulDetailsPanelSet-BasePremiumCosts-HOPBasePremiumLV-BasePremiumRow-HOPBasePremiumRowSet-0-Premium"] div[class="gw-value-readonly-wrapper"]').text(),
//         policyNumber : $reQuoteResponseText('div[id="PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-Quote_SummaryDV-PolicyNumber"] div[class="gw-value-readonly-wrapper"]').text()
//     }

//     expect(quoteScreenObject).toEqual({
//         jobStatus : 'Policy Change (Quoted)',
//         policyPeriod : '09/30/2029 - 09/30/2030',
//         oosPremium : '$41.00',
//         policyNumber : '8047905956'
//     })

//     // In Quote Screen, click on Issue Policy Button
//     const issuePolicyResponse = await apiContext.post(endpoint, {
//         form : {
//             csrfToken: token,
//             eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'
//         }
//     })

//     const $issuePolicyResponseText = cheerio.load(await issuePolicyResponse.text())
//     const changeBound = $issuePolicyResponseText('div[id="JobComplete-JobWizardInfoBar-JobLabel"] div[class="gw-label"]').text()
//     expect(changeBound).toBe('Policy Change (Bound)')

//     // In Policy Change bound Screen, click on view your Policy link
//     const viewpolicyResponse = await apiContext.post(endpoint, {
//         form : {
//             csrfToken: token,
//             eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
//         }
//     })

//     const $viewpolicyResponseText = cheerio.load(await viewpolicyResponse.text())
//     const policySummary = $viewpolicyResponseText('div[id="PolicyFile_Summary-ttlBar"] div[class="gw-TitleBar--title"]').text()
//     expect(policySummary).toContain('Policy Summary:')
//     const oosJobEffDate = $viewpolicyResponseText('div[id="PolicyFile_Summary-PolicyOverviewDashboard-CompletedPolicyTransactionsListViewTile-CompletedPolicyTransactionsListViewTile_LV-0-EffectiveDate"] div[class="gw-value-readonly-wrapper"]').text()
//     expect(oosJobEffDate).toBe('10/15/2029')

//     // In Policy Summary Screen, click on the new Policy Change (OOS Transaction)
//     const oosJobResponse = await apiContext.post(endpoint, {
//         form : {
//             'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': oosJobEffDate,
//             'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': oosJobEffDate,
//             csrfToken: token,
//             eventSource: 'PolicyFile_Summary-PolicyOverviewDashboard-CompletedPolicyTransactionsListViewTile-CompletedPolicyTransactionsListViewTile_LV-0-Number_act'
//         }
//     })

//     const $oosJobResponseText = cheerio.load(await oosJobResponse.text())
//     const oosWarning = $oosJobResponseText('body').text()
//     expect(oosWarning).not.toContain('Your Policy Change is an out-of-sequence transaction. There are future transactions at 10/31/2029.')
 })


// // Try to validate first the conflict error message doesn't appear after oos conflicts are resolved
