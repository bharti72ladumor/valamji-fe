import { deserializeAs, serializeAs } from 'cerialize';

export class Currency {

    @serializeAs('id')
    @deserializeAs('id')
    private _id: number;

    @serializeAs('createdDate')
    @deserializeAs('createdDate')
    private _createdDate: string;

    @serializeAs('currencyName')
    @deserializeAs('currencyName')
    private _currencyName: string;

    @serializeAs('currencySymbol')
    @deserializeAs('currencySymbol')
    private _currencySymbol: string;

    @serializeAs('exchangeRate')
    @deserializeAs('exchangeRate')
    private _exchangeRate: any;

    @serializeAs('isActive')
    @deserializeAs('isActive')
    private _isActive: boolean;

    @serializeAs('isSelected')
    @deserializeAs('isSelected')
    private _isSelected: boolean;

    @serializeAs('lastModifiedDate')
    @deserializeAs('lastModifiedDate')
    private _lastModifiedDate: string;

    @deserializeAs('isDefault')
    private _isDefault: boolean;

    constructor() {
        this.isSelected = false;
        this.isActive = false;
        this.isDefault = false;
    }


    /**
     * Getter isDefault
     * @return {boolean}
     */
	public get isDefault(): boolean {
		return this._isDefault;
	}

    /**
     * Setter isDefault
     * @param {boolean} value
     */
	public set isDefault(value: boolean) {
		this._isDefault = value;
	}


    /**
     * Getter lastModifiedDate
     * @return {string}
     */
	public get lastModifiedDate(): string {
		return this._lastModifiedDate;
	}

    /**
     * Setter lastModifiedDate
     * @param {string} value
     */
	public set lastModifiedDate(value: string) {
		this._lastModifiedDate = value;
	}


    /**
     * Getter id
     * @return {number}
     */
	public get id(): number {
		return this._id;
	}

    /**
     * Getter createdDate
     * @return {string}
     */
	public get createdDate(): string {
		return this._createdDate;
	}

    /**
     * Getter currencyName
     * @return {string}
     */
	public get currencyName(): string {
		return this._currencyName;
	}

    /**
     * Getter currencySymbol
     * @return {string}
     */
	public get currencySymbol(): string {
		return this._currencySymbol;
	}

    /**
     * Getter exchangeRate
     * @return {any}
     */
	public get exchangeRate(): any {
		return this._exchangeRate;
	}

    /**
     * Getter isActive
     * @return {boolean}
     */
	public get isActive(): boolean {
		return this._isActive;
	}

    /**
     * Getter isSelected
     * @return {boolean}
     */
	public get isSelected(): boolean {
		return this._isSelected;
	}

    /**
     * Setter id
     * @param {number} value
     */
	public set id(value: number) {
		this._id = value;
	}

    /**
     * Setter createdDate
     * @param {string} value
     */
	public set createdDate(value: string) {
		this._createdDate = value;
	}

    /**
     * Setter currencyName
     * @param {string} value
     */
	public set currencyName(value: string) {
		this._currencyName = value;
	}

    /**
     * Setter currencySymbol
     * @param {string} value
     */
	public set currencySymbol(value: string) {
		this._currencySymbol = value;
	}

    /**
     * Setter exchangeRate
     * @param {any} value
     */
	public set exchangeRate(value: any) {
		this._exchangeRate = value;
	}

    /**
     * Setter isActive
     * @param {boolean} value
     */
	public set isActive(value: boolean) {
		this._isActive = value;
	}

    /**
     * Setter isSelected
     * @param {boolean} value
     */
	public set isSelected(value: boolean) {
		this._isSelected = value;
	}
    
}