import {HttpClient} from './Core/HttpClient.js'
import {GroupsServices} from './Services/GroupsService.js'
import {ProjectsService} from './Services/ProjectsService.js'
import {DocumentsService} from './Services/DocumentsService.js'
import { KeysServices } from './Services/KeysService.js'
import { EntitiesServices } from './Services/EntitiesService.js'
import { ObjectsService } from './Services/ObjectsService.js'
import { StructuresService } from './Services/StructuresService.js'

export class LocalisrClient{

    client: HttpClient;
    language: string = 'en'

    /**
     * @param serverUrl the API to talk to, for a local or staging instance.
     *                  Defaults to the hosted one.
     */
    constructor(authorizationToken: string, projectToken: string, serverUrl?: string){
        this.client = new HttpClient(authorizationToken, projectToken, serverUrl)
    }

    setLanguage(language: string){
        this.language = language
        return this
    }

    keys(): KeysServices{
        return new KeysServices(this.language, this.client)
    }

    entities(): EntitiesServices{
        return new EntitiesServices(this.language, this.client)
    }

    objects(): ObjectsService{
        return new ObjectsService(this.language, this.client)
    }

    structures(): StructuresService{
        return new StructuresService(this.language, this.client)
    }

    groups(): GroupsServices{
        return new GroupsServices(this.language, this.client)
    }

    projects(): ProjectsService{
        return new ProjectsService(this.language, this.client)
    }

    documents(): DocumentsService{
        return new DocumentsService(this.language, this.client)
    }
}
